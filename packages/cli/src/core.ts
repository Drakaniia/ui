// Pure helpers for the CLI: config/registry types, detection, alias rewriting, guards.
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { basename, dirname, isAbsolute, join, relative, resolve, sep } from "node:path";

export const DEFAULT_REGISTRY = "https://alistair.runs-on.dev/ui/r";
const FORMAT_MAJOR = 1;

export class CliError extends Error {
  constructor(
    message: string,
    readonly code: 1 | 2 = 1,
  ) {
    super(message);
  }
}

export const FRAMEWORKS = {
  "next-app": { rsc: true, css: ["src/app/globals.css", "app/globals.css"] },
  "next-pages": { rsc: false, css: ["src/styles/globals.css", "styles/globals.css"] },
  vite: { rsc: false, css: ["src/index.css"] },
  "react-router": { rsc: false, css: ["app/app.css"] },
  "tanstack-start": { rsc: false, css: ["src/styles/app.css", "src/styles.css", "app/styles/app.css"] },
  astro: { rsc: false, css: ["src/styles/global.css"] },
} as const;
export type FrameworkId = keyof typeof FRAMEWORKS;

export type Installed = {
  version: string;
  files: Record<string, string>;
  dependencies: string[];
  registryDependencies: string[];
};
// drakaniia.json
export type Config = {
  framework: FrameworkId;
  rsc: boolean;
  tsx: boolean;
  css: string;
  aliases: { ui: string; utils: string; lib: string; hooks: string };
  registry: string;
  installed: Record<string, Installed>;
};
export type RegistryFile = { path: string; target: string; content: string; sha256: string };
export type Item = {
  name: string;
  version: string;
  title: string;
  description: string;
  category: string;
  client: boolean;
  dependencies: string[];
  registryDependencies: string[];
  files: RegistryFile[];
};
export type Index = {
  version: string;
  base: { files: RegistryFile[]; css?: string; dependencies: string[] };
  items: { name: string; title: string; category: string; description: string }[];
};

export const sha256 = (s: string) => createHash("sha256").update(lf(s)).digest("hex");
export const lf = (s: string) => s.replace(/\r\n/g, "\n");
export const posix = (p: string) => p.split(sep).join("/");

// ponytail: regex JSONC (comments + trailing commas); swap in jsonc-parser if a real tsconfig trips it.
export const parseJsonc = (s: string) =>
  JSON.parse(
    s
      .replace(/("(?:\\.|[^"\\])*")|\/\/[^\n]*|\/\*[\s\S]*?\*\//g, (_, str) => str ?? "")
      .replace(/,(\s*[}\]])/g, "$1"),
  );
// JSON from disk is untyped by nature.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const readJson = (path: string): any =>
  existsSync(path) ? parseJsonc(readFileSync(path, "utf8")) : undefined;

export function detectFramework(cwd: string, deps: Record<string, string>): FrameworkId | undefined {
  const names = Object.keys(deps);
  if (deps.next) return ["app", "src/app"].some((d) => existsSync(join(cwd, d))) ? "next-app" : "next-pages";
  if (deps["@react-router/dev"] || names.some((n) => n.startsWith("@remix-run/"))) return "react-router";
  if (deps["@tanstack/react-start"]) return "tanstack-start";
  if (deps.astro) return "astro";
  if (deps.vite && names.some((n) => n.startsWith("@vitejs/plugin-react"))) return "vite";
}

export const major = (range?: string) => Number(range?.match(/\d+/)?.[0]);

export function detectPm(cwd: string) {
  const locks = [
    ["bun.lock", "bun"],
    ["bun.lockb", "bun"],
    ["pnpm-lock.yaml", "pnpm"],
    ["yarn.lock", "yarn"],
    ["package-lock.json", "npm"],
  ];
  for (let d = resolve(cwd); ; d = dirname(d)) {
    const hit = locks.find(([f]) => existsSync(join(d, f!)));
    if (hit) return hit[1]!;
    if (dirname(d) === d) break;
  }
  const agent = process.env.npm_config_user_agent?.split("/")[0] ?? "";
  return ["bun", "pnpm", "yarn"].includes(agent) ? agent : "npm";
}

// Maps import aliases ("@/components/ui") to directories via tsconfig/jsconfig `paths`.
export function aliasResolver(cwd: string) {
  const entries: [string, string][] = [];
  for (const file of ["tsconfig.json", "tsconfig.app.json", "jsconfig.json"]) {
    const opts = readJson(join(cwd, file))?.compilerOptions;
    for (const [key, targets] of Object.entries<string[]>(opts?.paths ?? {}))
      if (key.endsWith("/*") && targets[0])
        entries.push([key.slice(0, -1), resolve(cwd, opts.baseUrl ?? ".", targets[0].replace(/\*$/, ""))]);
  }
  entries.sort(([a], [b]) => Number(b === "@/") - Number(a === "@/"));
  return {
    prefix: entries[0]?.[0],
    resolve(alias: string) {
      const hit = entries.find(([p]) => alias.startsWith(p));
      if (!hit) throw new CliError(`Alias "${alias}" is not in tsconfig.json compilerOptions.paths.`);
      return join(hit[1], alias.slice(hit[0].length));
    },
  };
}

// Canonical @drakaniia/ui specifiers -> project aliases; drops "use client" outside RSC.
export function transform(content: string, cfg: Pick<Config, "aliases" | "rsc">) {
  const out = content.replace(
    /(["'])@drakaniia\/ui\/([\w/-]+)\1/g,
    (_, q, p) => q + (p === "lib/cn" ? cfg.aliases.utils : `${cfg.aliases.ui}/${p}`) + q,
  );
  return cfg.rsc ? out : out.replace(/^\s*["']use client["'];?\s*\n/, "");
}

export const withEol = (content: string, existing?: string) =>
  existing?.includes("\r\n") ? lf(content).replace(/\n/g, "\r\n") : content;

// Registry file path -> absolute target inside `root`. Rejects traversal from both the registry and aliases.
export function safeTarget(root: string, dir: string, file: string) {
  if (isAbsolute(file) || file.split(/[\\/]/).includes(".."))
    throw new CliError(`Refusing unsafe registry path "${file}".`, 2);
  return insideRoot(root, join(dir, basename(file)));
}
export function insideRoot(root: string, path: string) {
  const rel = relative(root, path);
  if (!rel || rel.split(/[\\/]/)[0] === ".." || isAbsolute(rel))
    throw new CliError(`Refusing to write outside the project: ${path}`);
  return path;
}

const MARK = /\/\* drakaniia:start \*\/[\s\S]*?\/\* drakaniia:end \*\//;
// Idempotent: replaces the marked block, or inserts it after the leading @import lines.
export function upsertBlock(css: string, block: string) {
  const wrapped = `/* drakaniia:start */\n${block.trim()}\n/* drakaniia:end */`;
  if (MARK.test(css)) return css.replace(MARK, () => wrapped);
  const head = css.match(/^(?:\s*@import[^\n]*\n)*/)?.[0] ?? "";
  return `${head}${head ? "\n" : ""}${wrapped}\n${css.slice(head.length)}`;
}

export const depName = (spec: string) => {
  const at = spec.indexOf("@", 1);
  return at > 0 ? spec.slice(0, at) : spec;
};
// ponytail: presence check only, not semver range compatibility.
export function missingDeps(pkg: Record<string, Record<string, string> | undefined>, specs: string[]) {
  const have = { ...pkg.dependencies, ...pkg.devDependencies, ...pkg.peerDependencies };
  return [...new Set(specs)].filter((s) => !(depName(s) in have));
}

export function closest(name: string, names: string[]) {
  const dist = (a: string, b: string) => {
    let row = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
      const next = [i];
      for (let j = 1; j <= b.length; j++)
        next[j] = Math.min(row[j]! + 1, next[j - 1]! + 1, row[j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1));
      row = next;
    }
    return row[b.length]!;
  };
  return names.filter((n) => n.includes(name) || name.includes(n) || dist(n, name) <= 2).slice(0, 3);
}

// Fetches an item and its registryDependencies, dependencies first.
export async function resolveTree(names: string[], fetchItem: (n: string) => Promise<Item>) {
  const out = new Map<string, Item>();
  const seen = new Set<string>();
  const visit = async (name: string) => {
    if (seen.has(name)) return;
    seen.add(name);
    const item = await fetchItem(name);
    for (const dep of item.registryDependencies) await visit(dep);
    out.set(name, item);
  };
  for (const n of names) await visit(n);
  return [...out.values()];
}

export function registryClient(base: string) {
  const url = new URL(base);
  if (url.protocol !== "https:" && !["localhost", "127.0.0.1"].includes(url.hostname))
    throw new CliError(`The registry must use https: ${base}`);
  const get = async (path: string) => {
    const target = `${base.replace(/\/$/, "")}/${path}`;
    let res: Response;
    try {
      res = await fetch(target);
    } catch (e) {
      throw new CliError(`Could not reach ${target}: ${(e as Error).message}`, 2);
    }
    if (!res.ok) throw new CliError(`${target} responded ${res.status} ${res.statusText}`, 2);
    const data = await res.json();
    const fmt = Number(String(data.$format).match(/^drakaniia-registry@(\d+)$/)?.[1]);
    if (fmt !== FORMAT_MAJOR)
      throw new CliError(
        fmt > FORMAT_MAJOR
          ? `The registry uses ${data.$format}; update the CLI: npx @drakaniia/cli@latest`
          : `Unrecognised registry format at ${target}`,
        2,
      );
    return data;
  };
  return {
    index: (): Promise<Index> => get("index.json"),
    item: (name: string): Promise<Item> => {
      if (!/^[a-z0-9-]+$/.test(name)) throw new CliError(`Invalid component name "${name}".`, 2);
      return get(`${name}.json`);
    },
  };
}
