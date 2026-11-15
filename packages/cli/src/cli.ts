#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { basename, dirname, join, relative, resolve } from "node:path";
import { parseArgs, styleText } from "node:util";
import { autocompleteMultiselect, confirm, isCancel, select } from "@clack/prompts";
import { createTwoFilesPatch } from "diff";
import pkg from "../package.json" with { type: "json" };
import {
  aliasResolver,
  CliError,
  type Config,
  closest,
  DEFAULT_REGISTRY,
  depName,
  detectFramework,
  detectPm,
  FRAMEWORKS,
  type FrameworkId,
  type Index,
  insideRoot,
  type Item,
  lf,
  major,
  missingDeps,
  posix,
  readJson,
  registryClient,
  resolveTree,
  safeTarget,
  sha256,
  transform,
  upsertBlock,
  withEol,
} from "./core";

const HELP = `drakaniia ${pkg.version}: copy @drakaniia/ui components into your project

Usage: drakaniia <command> [options]

  init                 Set up drakaniia.json, the cn util, theme tokens and base deps
  add [names...]       Copy components (and their registry deps); no names opens a picker
  diff [name]          Show upstream changes for installed components
  update [names...]    Apply upstream changes (--all for every installed component)
  remove <names...>    Delete copied components
  list                 List components (--json)
  search <query>       Search components (--json)

Options:
  -y, --yes            Accept defaults without prompting (existing files are skipped)
  --overwrite          Overwrite existing or locally modified files
  -f, --force          init: re-run; remove: ignore dependents
  --cwd <path>         Project directory (default: current directory)
  --framework <id>     ${Object.keys(FRAMEWORKS).join(" | ")}
  --css <path>         CSS entry file
  --path <dir>         add: target directory instead of the ui alias
  --dry-run            add: print planned writes and installs
  --skip-install       Do not run the package manager
  --registry <url>     init/list/search: registry base URL`;

const parse = () => parseArgs({
  allowPositionals: true,
  options: {
    yes: { type: "boolean", short: "y" },
    overwrite: { type: "boolean" },
    force: { type: "boolean", short: "f" },
    cwd: { type: "string" },
    framework: { type: "string" },
    css: { type: "string" },
    path: { type: "string" },
    "dry-run": { type: "boolean" },
    "skip-install": { type: "boolean" },
    all: { type: "boolean" },
    json: { type: "boolean" },
    registry: { type: "string" },
    help: { type: "boolean", short: "h" },
    version: { type: "boolean", short: "v" },
  },
});
let parsed: ReturnType<typeof parse>;
try {
  parsed = parse();
} catch (e) {
  console.error(styleText("red", `✖ ${(e as Error).message}`));
  process.exit(1);
}
const { values: flags, positionals } = parsed;

const cwd = resolve(flags.cwd ?? ".");
const configPath = join(cwd, "drakaniia.json");
const interactive = !flags.yes && Boolean(process.stdin.isTTY && process.stdout.isTTY);

const log = (msg: string) => console.log(msg);
const warn = (msg: string) => console.warn(styleText("yellow", `! ${msg}`));
const done = (msg: string) => console.log(styleText("green", `✔ ${msg}`));

async function ask<T>(prompt: Promise<T>): Promise<Exclude<T, symbol>> {
  const value = await prompt;
  if (isCancel(value)) throw new CliError("Cancelled.");
  return value as Exclude<T, symbol>;
}

const readPkg = () => readJson(join(cwd, "package.json")) ?? {};
const saveConfig = (config: Config) => writeFileSync(configPath, `${JSON.stringify(config, null, 2)}\n`);
const localFile = (rel: string) => {
  const p = insideRoot(cwd, join(cwd, rel));
  return existsSync(p) ? readFileSync(p, "utf8") : undefined;
};

async function loadConfig(): Promise<Config> {
  if (!existsSync(configPath)) {
    if (!interactive || !(await ask(confirm({ message: "No drakaniia.json found. Run init now?" }))))
      throw new CliError("No drakaniia.json found. Run `npx @drakaniia/cli init` first.");
    await init();
  }
  return readJson(configPath);
}

function warnDirty() {
  const git = spawnSync("git", ["status", "--porcelain", "--", "."], { cwd, encoding: "utf8" });
  if (git.status === 0 && git.stdout.trim()) warn("The git working tree has uncommitted changes.");
}

function run(cmd: string, args: string[]) {
  const win = process.platform === "win32";
  // cmd.exe eats ^ in version ranges unless quoted.
  const r = spawnSync(cmd, win ? args.map((a) => `"${a}"`) : args, { cwd, stdio: "inherit", shell: win });
  if (r.status !== 0) throw new CliError(`${cmd} ${args.join(" ")} failed.`);
}

function install(specs: string[]) {
  const todo = missingDeps(readPkg(), specs);
  if (!todo.length) return;
  if (flags["dry-run"] || flags["skip-install"])
    return log(`${flags["dry-run"] ? "Would install" : "Skipped install of"}: ${todo.join(" ")}`);
  const pm = detectPm(cwd);
  log(`Installing ${todo.join(" ")} with ${pm}`);
  run(pm, [pm === "npm" ? "install" : "add", ...todo]);
}

function printDiff(rel: string, local: string, upstream: string) {
  const patch = createTwoFilesPatch(`a/${rel}`, `b/${rel}`, lf(local), lf(upstream), "local", "upstream");
  if (lf(local) === lf(upstream)) return log(`${rel}: no changes`);
  for (const line of patch.split("\n").slice(2)) {
    const color = line.startsWith("+") ? "green" : line.startsWith("-") ? "red" : line.startsWith("@@") ? "cyan" : null;
    log(color ? styleText(color, line) : line);
  }
}

// Writes a file, prompting on conflicts. `allowNew` adds the update-only "write .new" choice.
async function writeWithPrompt(rel: string, content: string, allowNew = false) {
  const target = join(cwd, rel);
  const existing = existsSync(target) ? readFileSync(target, "utf8") : undefined;
  if (existing !== undefined && sha256(existing) === sha256(content)) return log(`unchanged ${rel}`);
  if (existing !== undefined && !flags.overwrite) {
    let choice = "skip";
    while (interactive) {
      choice = await ask(
        select({
          message: `${rel} ${allowNew ? "has local changes" : "already exists"}`,
          options: [
            { value: "overwrite", label: "Overwrite" },
            { value: "skip", label: "Skip" },
            ...(allowNew ? [{ value: "new", label: `Write ${basename(rel)}.new next to it` }] : []),
            { value: "diff", label: "Show diff" },
          ],
        }),
      );
      if (choice !== "diff") break;
      printDiff(rel, existing, content);
    }
    if (choice === "skip") return log(`skipped ${rel}`);
    if (choice === "new") {
      writeFileSync(`${target}.new`, withEol(content, existing));
      return log(`wrote ${rel}.new`);
    }
  }
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, withEol(content, existing));
  log(`wrote ${rel}`);
}

// Project-relative (posix) path where a registry file lives: the recorded path if installed, else the ui alias.
function placeFile(config: Config, file: Item["files"][number], recorded?: Record<string, string>) {
  const known = Object.keys(recorded ?? {}).find((r) => basename(r) === basename(file.path));
  if (known) return known;
  const dir = flags.path ? resolve(cwd, flags.path) : aliasResolver(cwd).resolve(config.aliases.ui);
  return posix(relative(cwd, safeTarget(cwd, dir, file.path)));
}

function checkNames(names: string[], index: Index) {
  const all = index.items.map((i) => i.name);
  for (const n of names)
    if (!all.includes(n)) {
      const near = closest(n, all);
      throw new CliError(`Unknown component "${n}".${near.length ? ` Did you mean: ${near.join(", ")}?` : ""}`);
    }
}

async function init() {
  const projectPkg = readJson(join(cwd, "package.json"));
  if (!projectPkg) throw new CliError(`No package.json in ${cwd}.`);
  const previous: Config | undefined = readJson(configPath);
  if (previous && !flags.force) throw new CliError("drakaniia.json already exists. Use --force to re-run init.");

  const deps = { ...projectPkg.dependencies, ...projectPkg.devDependencies };
  const framework = (flags.framework ?? detectFramework(cwd, deps)) as FrameworkId | undefined;
  if (!framework || !(framework in FRAMEWORKS))
    throw new CliError(`Could not detect a supported framework. Pass --framework <${Object.keys(FRAMEWORKS).join("|")}>.`);
  if (major(deps.react) !== 19) throw new CliError(`React 19 is required (found ${deps.react ?? "none"}).`);
  if (major(deps.tailwindcss) !== 4)
    throw new CliError(
      `Tailwind CSS v4 is required (found ${deps.tailwindcss ?? "none"}). See https://tailwindcss.com/docs/installation`,
    );
  if (framework === "astro" && !deps["@astrojs/react"])
    warn("@astrojs/react is missing. Run `npx astro add react` so components can render as islands.");

  const shadcn = readJson(join(cwd, "components.json"));
  const paths = aliasResolver(cwd);
  const p = paths.prefix;
  if (!p && !shadcn?.aliases)
    throw new CliError(
      `No import alias found. Add "paths": { "@/*": ["./src/*"] } to compilerOptions in tsconfig.json` +
        (framework === "vite" ? ", plus the matching resolve.alias in vite.config," : "") +
        " then re-run init.",
    );
  const fw = FRAMEWORKS[framework];
  const sa = shadcn?.aliases ?? {};
  const config: Config = {
    framework,
    rsc: shadcn?.rsc ?? fw.rsc,
    tsx: shadcn?.tsx ?? true,
    css: flags.css ?? shadcn?.tailwind?.css ?? fw.css.find((c) => existsSync(join(cwd, c))) ?? fw.css[0],
    aliases: {
      ui: sa.ui ?? (sa.components ? `${sa.components}/ui` : `${p}components/ui`),
      utils: sa.utils ?? `${p}lib/utils`,
      lib: sa.lib ?? `${p}lib`,
      hooks: sa.hooks ?? `${p}hooks`,
    },
    registry: flags.registry ?? previous?.registry ?? DEFAULT_REGISTRY,
    installed: previous?.installed ?? {},
  };
  if (shadcn) log("Reusing aliases and CSS path from components.json");
  if (!config.tsx) warn("Components are TypeScript (.tsx); JavaScript projects are not supported yet.");

  const index = await registryClient(config.registry).index();

  const utils = paths.resolve(config.aliases.utils);
  const found = [".ts", ".tsx", ".js", ".jsx", "/index.ts"].find((ext) => existsSync(utils + ext));
  if (found) log(`Using existing ${config.aliases.utils} for cn()`);
  else
    for (const f of index.base.files)
      await writeWithPrompt(posix(relative(cwd, insideRoot(cwd, `${utils}.ts`))), transform(f.content, config));

  const cssPath = insideRoot(cwd, join(cwd, config.css));
  if (!index.base.css) {
    // theme.css is not published yet (M2); nothing to inject.
  } else if (existsSync(cssPath)) {
    const css = readFileSync(cssPath, "utf8");
    writeFileSync(cssPath, withEol(upsertBlock(lf(css), index.base.css), css));
    log(`Updated theme tokens in ${config.css}`);
  } else warn(`CSS entry ${config.css} not found; pass --css <path> and re-run init --force.`);

  install(index.base.dependencies);
  saveConfig(config);
  if (framework === "vite") warn('Make sure vite.config resolves the "@" alias (resolve.alias or vite-tsconfig-paths).');
  done(`Initialized ${framework} project. Add components with: npx @drakaniia/cli add button`);
}

async function add(names: string[]) {
  const config = await loadConfig();
  const registry = registryClient(config.registry);
  const index = await registry.index();
  if (!names.length) {
    if (!interactive) throw new CliError("Name the components to add, e.g. `drakaniia add button card`.");
    const items = [...index.items].sort((a, b) => a.category.localeCompare(b.category) || a.name.localeCompare(b.name));
    names = await ask(
      autocompleteMultiselect({
        message: "Components to add (type to search)",
        options: items.map((i) => ({ value: i.name, label: i.title, hint: `${i.category}: ${i.description}` })),
        required: true,
      }),
    );
  }
  checkNames(names, index);
  const items = await resolveTree(names, registry.item);
  if (flags.overwrite) warnDirty();

  for (const item of items) {
    const files: Record<string, string> = {};
    for (const f of item.files) {
      const rel = placeFile(config, f);
      const content = transform(f.content, config);
      files[rel] = sha256(content);
      if (flags["dry-run"]) log(`Would write ${rel}`);
      else await writeWithPrompt(rel, content);
    }
    const { version, dependencies, registryDependencies } = item;
    config.installed[item.name] = { version, files, dependencies, registryDependencies };
  }
  install([...index.base.dependencies, ...items.flatMap((i) => i.dependencies)]);
  if (flags["dry-run"]) return;
  saveConfig(config);
  done(`Added ${items.map((i) => i.name).join(", ")}`);
}

async function diff(name?: string) {
  const config = await loadConfig();
  const registry = registryClient(config.registry);
  if (name && !config.installed[name]) throw new CliError(`${name} is not installed.`);
  let clean = true;
  for (const n of name ? [name] : Object.keys(config.installed)) {
    const record = config.installed[n]!;
    const item = await registry.item(n);
    const upstream = item.files.map((f) => [placeFile(config, f, record.files), transform(f.content, config)] as const);
    if (name) {
      for (const [rel, content] of upstream) printDiff(rel, localFile(rel) ?? "", content);
      continue;
    }
    const changed = upstream.some(([rel, content]) => sha256(content) !== record.files[rel]);
    const modified = Object.entries(record.files).some(([rel, hash]) => {
      const local = localFile(rel);
      return local === undefined || sha256(local) !== hash;
    });
    if (!changed && !modified) continue;
    clean = false;
    const notes = [changed && `upstream changed (${record.version} -> ${item.version})`, modified && "modified locally"];
    log(`${n}: ${notes.filter(Boolean).join(", ")}`);
  }
  if (!name && clean) done("All installed components match upstream.");
}

async function update(names: string[]) {
  const config = await loadConfig();
  if (flags.all) names = Object.keys(config.installed);
  if (!names.length) throw new CliError("Name the components to update, or pass --all.");
  for (const n of names) if (!config.installed[n]) throw new CliError(`${n} is not installed.`);
  warnDirty();
  const registry = registryClient(config.registry);
  const deps: string[] = [];
  for (const n of names) {
    const record = config.installed[n]!;
    const item = await registry.item(n);
    const files: Record<string, string> = {};
    for (const f of item.files) {
      const rel = placeFile(config, f, record.files);
      const content = transform(f.content, config);
      const local = localFile(rel);
      const pristine = local === undefined || sha256(local) === record.files[rel];
      if (pristine && local !== undefined && sha256(local) !== sha256(content)) {
        writeFileSync(join(cwd, rel), withEol(content, local));
        log(`updated ${rel}`);
      } else await writeWithPrompt(rel, content, true);
      files[rel] = sha256(content);
    }
    const { version, dependencies, registryDependencies } = item;
    config.installed[n] = { version, files, dependencies, registryDependencies };
    deps.push(...dependencies);
  }
  install(deps);
  saveConfig(config);
  done(`Updated ${names.join(", ")}`);
}

async function remove(names: string[]) {
  const config = await loadConfig();
  if (!names.length) throw new CliError("Name the components to remove.");
  for (const n of names) if (!config.installed[n]) throw new CliError(`${n} is not installed.`);
  const dependents = Object.entries(config.installed)
    .filter(([k, r]) => !names.includes(k) && r.registryDependencies.some((d) => names.includes(d)))
    .map(([k]) => k);
  if (dependents.length) {
    const msg = `${names.join(", ")} ${names.length > 1 ? "are" : "is"} used by ${dependents.join(", ")}`;
    if (!flags.force) throw new CliError(`${msg}. Use --force to remove anyway.`);
    warn(msg);
  }
  warnDirty();

  for (const n of names) {
    for (const [rel, hash] of Object.entries(config.installed[n]!.files)) {
      const local = localFile(rel);
      if (local === undefined) continue;
      if (sha256(local) !== hash && !(interactive && (await ask(confirm({ message: `${rel} has local changes. Delete it anyway?` }))))) {
        warn(`kept ${rel} (local changes)`);
        continue;
      }
      rmSync(join(cwd, rel));
      log(`deleted ${rel}`);
    }
  }
  const removed = names.flatMap((n) => config.installed[n]!.dependencies);
  for (const n of names) delete config.installed[n];
  saveConfig(config);
  done(`Removed ${names.join(", ")}`);

  // Opt-in only: never uninstall without an explicit yes.
  const stillUsed = new Set(Object.values(config.installed).flatMap((r) => r.dependencies.map(depName)));
  const { dependencies, devDependencies } = readPkg();
  const have = { ...dependencies, ...devDependencies };
  const unused = [...new Set(removed.map(depName))].filter((d) => !stillUsed.has(d) && d in have);
  if (!unused.length) return;
  if (interactive && (await ask(confirm({ message: `Uninstall now-unused ${unused.join(", ")}?`, initialValue: false })))) {
    const pm = detectPm(cwd);
    run(pm, [pm === "npm" ? "uninstall" : "remove", ...unused]);
  } else log(`No longer used by any component: ${unused.join(", ")}`);
}

async function list(query?: string) {
  const config: Config | undefined = readJson(configPath);
  const index = await registryClient(flags.registry ?? config?.registry ?? DEFAULT_REGISTRY).index();
  const q = query?.toLowerCase();
  const near = q ? closest(q, index.items.map((i) => i.name)) : [];
  const rows = index.items
    .filter((i) => !q || near.includes(i.name) || `${i.name} ${i.title} ${i.description}`.toLowerCase().includes(q))
    .map((i) => ({ ...i, installed: config?.installed[i.name]?.version ?? null, latest: index.version }));
  if (flags.json) return log(JSON.stringify(rows, null, 2));
  if (!rows.length) return log(`No components match "${query}".`);
  for (const r of rows) {
    const status = r.installed ? styleText("green", `installed ${r.installed}${r.installed === r.latest ? "" : ` -> ${r.latest}`}`) : "";
    log(`${r.installed ? "●" : "○"} ${r.name.padEnd(16)} ${styleText("dim", r.category.padEnd(11))} ${status || styleText("dim", r.description)}`);
  }
}

async function main() {
  const [command, ...args] = positionals;
  if (flags.version) return log(pkg.version);
  if (flags.help || !command) return log(HELP);
  switch (command) {
    case "init":
      return init();
    case "add":
      return add(args);
    case "diff":
      return diff(args[0]);
    case "update":
      return update(args);
    case "remove":
      return remove(args);
    case "list":
      return list();
    case "search":
      if (!args[0]) throw new CliError("Usage: drakaniia search <query>");
      return list(args[0]);
    default:
      throw new CliError(`Unknown command "${command}".\n\n${HELP}`);
  }
}

main().catch((e) => {
  if (!(e instanceof CliError)) throw e;
  console.error(styleText("red", `✖ ${e.message}`));
  process.exit(e.code);
});
