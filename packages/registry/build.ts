// Builds the drakaniia-registry@1 JSON from packages/ui: r/index.json, r/{name}.json
// and the pinned snapshots r/v/{version}/{name}.json. Run: bun build.ts [outDir] [--snapshot]
// Released versions are frozen in snapshots/{version} (`--snapshot`, run by the release
// workflow right after `changeset version`) and served as-is forever after.
import { createHash } from "node:crypto";
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import config from "../ui/registry.config";

export const FORMAT = "drakaniia-registry@1";
const UI = resolve(import.meta.dir, "../ui");
const DOCS = "https://alistair.runs-on.dev/ui/docs/components";
const PEERS = new Set(["react", "react-dom"]);
const SNAPSHOTS = join(import.meta.dir, "snapshots");

export const sha256 = (s: string) =>
  createHash("sha256").update(s.replace(/\r\n/g, "\n")).digest("hex");

const pkg = JSON.parse(readFileSync(join(UI, "package.json"), "utf8"));
const ranges: Record<string, string> = { ...pkg.peerDependencies, ...pkg.dependencies };
const title = (name: string) => name.replace(/(^|-)(\w)/g, (_, d, c) => (d ? " " : "") + c.toUpperCase());
const pkgName = (spec: string) => spec.split("/").slice(0, spec.startsWith("@") ? 2 : 1).join("/");

// Rewrites relative imports to canonical @drakaniia/ui specifiers and collects what they point at.
function canonicalize(file: string, source: string) {
  const deps = new Set<string>();
  const locals = new Set<string>();
  const content = source.replace(/((?:from|import)\s+)(["'])([^"']+)\2/g, (_, kw, q, spec: string) => {
    if (spec === "../lib/cn") return `${kw}${q}@drakaniia/ui/lib/cn${q}`;
    if (spec.startsWith("./")) {
      locals.add(spec.slice(2));
      return `${kw}${q}@drakaniia/ui/${spec.slice(2)}${q}`;
    }
    if (spec.startsWith(".")) throw new Error(`${file}: unsupported relative import "${spec}"`);
    const name = pkgName(spec);
    if (!PEERS.has(name)) {
      if (!ranges[name]) throw new Error(`${file}: "${name}" is not declared in packages/ui/package.json`);
      deps.add(`${name}@${ranges[name]}`);
    }
    return `${kw}${q}${spec}${q}`;
  });
  return { content, deps, locals };
}

export function buildRegistry(outDir: string) {
  const version: string = pkg.version;
  const dir = join(UI, "src/components");
  const owner = new Map<string, string>();
  for (const [name, c] of Object.entries(config)) for (const f of [name, ...(c.parts ?? [])]) owner.set(f, name);

  const onDisk = readdirSync(dir).filter((f) => f.endsWith(".tsx")).map((f) => f.slice(0, -4)).sort();
  const unlisted = onDisk.filter((f) => !owner.has(f));
  if (unlisted.length) throw new Error(`Missing from registry.config.ts: ${unlisted.join(", ")}`);

  const items = Object.keys(config).sort().map((name) => {
    const c = config[name]!;
    const deps = new Set<string>();
    const registryDependencies = new Set<string>();
    const files = [name, ...(c.parts ?? [])].map((f) => {
      const out = canonicalize(`${f}.tsx`, readFileSync(join(dir, `${f}.tsx`), "utf8"));
      out.deps.forEach((d) => deps.add(d));
      for (const l of out.locals) {
        const o = owner.get(l);
        if (!o) throw new Error(`${f}.tsx imports unknown component "./${l}"`);
        if (o !== name) registryDependencies.add(o);
      }
      return { path: `components/ui/${f}.tsx`, target: "ui", content: out.content, sha256: sha256(out.content) };
    });
    return {
      $format: FORMAT,
      name,
      version,
      title: title(name),
      description: c.description,
      category: c.category,
      client: files.some((f) => /^\s*["']use client["']/.test(f.content)),
      dependencies: [...deps].sort(),
      registryDependencies: [...registryDependencies].sort(),
      files,
      docs: `${DOCS}/${name}`,
    };
  });

  const cn = canonicalize("lib/cn.ts", readFileSync(join(UI, "src/lib/cn.ts"), "utf8"));
  const theme = join(UI, "src/styles/theme.css");
  const index = {
    $format: FORMAT,
    version,
    base: {
      files: [{ path: "lib/utils.ts", target: "utils", content: cn.content, sha256: sha256(cn.content) }],
      css: existsSync(theme) ? readFileSync(theme, "utf8") : undefined,
      dependencies: [...cn.deps].sort(),
    },
    items: items.map(({ name, title, category, description }) => ({ name, title, category, description })),
  };

  rmSync(outDir, { recursive: true, force: true });
  const write = (rel: string, data: unknown) => {
    const path = join(outDir, rel);
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, `${JSON.stringify(data, null, 2)}\n`);
  };
  write("index.json", index);
  for (const item of items) write(`${item.name}.json`, item);
  if (existsSync(SNAPSHOTS)) cpSync(SNAPSHOTS, join(outDir, "v"), { recursive: true });
  // Unreleased version: generate its snapshot from source until it is frozen.
  if (!existsSync(join(SNAPSHOTS, version))) {
    for (const item of items) write(`v/${version}/${item.name}.json`, item);
    write(`v/${version}/index.json`, index);
  }
  return { version, count: items.length };
}

if (import.meta.main) {
  const outArg = process.argv.slice(2).find((a) => !a.startsWith("-"));
  const out = resolve(outArg ?? join(import.meta.dir, "dist/r"));
  const { version, count } = buildRegistry(out);
  console.log(`registry ${version}: ${count} items -> ${out}`);
  if (process.argv.includes("--snapshot") && !existsSync(join(SNAPSHOTS, version))) {
    cpSync(join(out, "v", version), join(SNAPSHOTS, version), { recursive: true });
    console.log(`froze snapshots/${version}`);
  }
}
