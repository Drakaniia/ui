// Fixture suite: one minimal project per framework, run against a local registry
// built from the current packages/ui. Files are typechecked with packages/cli's deps.
import { afterAll, beforeAll, expect, test } from "bun:test";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { buildRegistry } from "@drakaniia/registry";
import { parseJsonc, safeTarget, transform, upsertBlock } from "../src/core";

const CLI = join(import.meta.dir, "../src/cli.ts");
const TMP = join(import.meta.dir, ".tmp");
const REG = join(TMP, "registry");
const TSC = require.resolve("typescript/lib/tsc.js");

const options = (paths: Record<string, string[]>) => ({
  target: "ES2022",
  lib: ["dom", "esnext"],
  module: "esnext",
  moduleResolution: "bundler",
  jsx: "react-jsx",
  strict: true,
  noEmit: true,
  skipLibCheck: true,
  paths,
});
const tsconfig = (paths: Record<string, string[]>) =>
  JSON.stringify({ compilerOptions: options(paths), include: ["**/*.ts", "**/*.tsx"] });

type Fixture = { deps: Record<string, string>; rsc: boolean; ui: string; files: Record<string, string> };
const FIXTURES: Record<string, Fixture> = {
  "next-app": {
    deps: { next: "^16.0.0" },
    rsc: true,
    ui: "src/components/shadcn", // from components.json
    files: {
      "tsconfig.json": `{\n  // comments + trailing commas\n  "compilerOptions": ${JSON.stringify(options({ "@/*": ["./src/*"] }))},\n  "include": ["**/*.ts", "**/*.tsx"],\n}\n`,
      "components.json": JSON.stringify({
        rsc: true,
        tsx: true,
        tailwind: { css: "src/app/globals.css" },
        aliases: { components: "@/components", utils: "@/lib/utils", ui: "@/components/shadcn" },
      }),
      "src/app/globals.css": '@import "tailwindcss";\n',
      "src/lib/utils.ts":
        '// existing\nimport { type ClassValue, clsx } from "clsx";\nimport { twMerge } from "tailwind-merge";\n\nexport const cn = (...i: ClassValue[]) => twMerge(clsx(i));\n',
    },
  },
  "next-pages": {
    deps: { next: "^16.0.0" },
    rsc: false,
    ui: "components/ui",
    files: { "tsconfig.json": tsconfig({ "@/*": ["./*"] }), "pages/.keep": "", "styles/globals.css": "" },
  },
  vite: {
    deps: { vite: "^7.0.0", "@vitejs/plugin-react": "^5.0.0" },
    rsc: false,
    ui: "src/components/ui",
    files: {
      "tsconfig.json": '{ "files": [], "references": [{ "path": "./tsconfig.app.json" }] }',
      "tsconfig.app.json": tsconfig({ "@/*": ["./src/*"] }),
      "src/index.css": "",
    },
  },
  "react-router": {
    deps: { "@react-router/dev": "^7.0.0", "react-router": "^7.0.0" },
    rsc: false,
    ui: "app/components/ui",
    files: { "tsconfig.json": tsconfig({ "~/*": ["./app/*"] }), "app/app.css": "" },
  },
  "tanstack-start": {
    deps: { "@tanstack/react-start": "^1.0.0", vite: "^7.0.0", "@vitejs/plugin-react": "^5.0.0" },
    rsc: false,
    ui: "src/components/ui",
    files: { "tsconfig.json": tsconfig({ "@/*": ["./src/*"] }), "src/styles/app.css": "" },
  },
  astro: {
    deps: { astro: "^5.0.0", "@astrojs/react": "^4.0.0" },
    rsc: false,
    ui: "src/components/ui",
    files: { "tsconfig.json": tsconfig({ "@/*": ["./src/*"] }), "src/styles/global.css": "" },
  },
};

let server: ReturnType<typeof Bun.serve>;
let registry: string;

beforeAll(() => {
  rmSync(TMP, { recursive: true, force: true });
  buildRegistry(REG);
  server = Bun.serve({
    port: 0,
    async fetch(req) {
      const file = Bun.file(join(REG, new URL(req.url).pathname));
      return (await file.exists()) ? new Response(file) : new Response("not found", { status: 404 });
    },
  });
  registry = `http://localhost:${server.port}`;
});
afterAll(() => server.stop(true));

const read = (...p: string[]) => readFileSync(join(...p), "utf8");
function project(name: string, fx: Fixture, react = "^19.2.3") {
  const dir = join(TMP, name);
  const files = {
    "package.json": JSON.stringify({ name, private: true, dependencies: { react, "react-dom": react, tailwindcss: "^4", ...fx.deps } }),
    ...fx.files,
  };
  for (const [rel, content] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, rel)), { recursive: true });
    writeFileSync(join(dir, rel), content);
  }
  return dir;
}
// Async spawn: a sync spawn would block the in-process registry server.
async function cli(dir: string, ...args: string[]) {
  const p = Bun.spawn([process.execPath, CLI, ...args, "--cwd", dir], { stdout: "pipe", stderr: "pipe" });
  const [out, err, code] = await Promise.all([new Response(p.stdout).text(), new Response(p.stderr).text(), p.exited]);
  return { code, out: out + err };
}

for (const [name, fx] of Object.entries(FIXTURES)) {
  test(`${name}: init -> add -> typecheck -> diff -> remove`, async () => {
    const dir = project(name, fx);
    expect(await cli(dir, "init", "--yes", "--skip-install", "--registry", registry)).toMatchObject({ code: 0 });
    const config = JSON.parse(read(dir, "drakaniia.json"));
    expect(config).toMatchObject({ framework: name, rsc: fx.rsc });

    const added = await cli(dir, "add", "command", "form", "button", "--yes", "--skip-install");
    expect(added).toMatchObject({ code: 0 });
    expect(added.out).toContain("cmdk@^"); // optional peer planned for install
    const ui = join(dir, fx.ui);
    for (const f of ["button", "command", "dialog", "form", "label"]) expect(existsSync(join(ui, `${f}.tsx`))).toBe(true);
    expect(read(ui, "command.tsx")).toContain(`"${config.aliases.ui}/dialog"`);
    expect(read(ui, "dialog.tsx").startsWith('"use client"')).toBe(fx.rsc);
    if (name === "next-app") expect(read(dir, "src/lib/utils.ts")).toStartWith("// existing");

    const project_ = existsSync(join(dir, "tsconfig.app.json")) ? "tsconfig.app.json" : "tsconfig.json";
    const tsc = Bun.spawnSync([process.execPath, TSC, "-p", join(dir, project_)]);
    expect({ code: tsc.exitCode, out: tsc.stdout.toString() }).toMatchObject({ code: 0 });

    expect((await cli(dir, "diff")).out).toContain("match upstream");
    writeFileSync(join(ui, "button.tsx"), `${read(ui, "button.tsx")}// local edit\n`);
    expect((await cli(dir, "diff")).out).toContain("button: modified locally");
    expect((await cli(dir, "add", "button", "--yes", "--skip-install")).out).toContain("skipped");
    expect(read(ui, "button.tsx")).toContain("// local edit");

    const blocked = await cli(dir, "remove", "dialog", "--yes");
    expect(blocked).toMatchObject({ code: 1 });
    expect(blocked.out).toContain("used by command");
    expect(await cli(dir, "remove", "command", "dialog", "--yes")).toMatchObject({ code: 0 });
    expect(existsSync(join(ui, "dialog.tsx"))).toBe(false);
    expect(Object.keys(JSON.parse(read(dir, "drakaniia.json")).installed).sort()).toEqual(["button", "form", "label"]);
  }, 60_000);
}

test("update applies upstream changes and keeps local edits unless --overwrite", async () => {
  const dir = project("update", FIXTURES.vite!);
  await cli(dir, "init", "--yes", "--skip-install", "--registry", registry);
  await cli(dir, "add", "button", "--yes", "--skip-install");
  const file = join(dir, "src/components/ui/button.tsx");
  const itemPath = join(REG, "button.json");
  const original = read(itemPath);
  const bump = (marker: string) => {
    const item = JSON.parse(original);
    item.files[0].content += `// ${marker}\n`;
    writeFileSync(itemPath, JSON.stringify(item));
  };
  try {
    bump("upstream 1");
    expect((await cli(dir, "diff")).out).toContain("button: upstream changed");
    expect((await cli(dir, "diff", "button")).out).toContain("+// upstream 1");
    await cli(dir, "update", "button", "--yes", "--skip-install");
    expect(read(file)).toContain("// upstream 1"); // pristine file: updated without a prompt

    writeFileSync(file, `${read(file)}// mine\n`);
    bump("upstream 2");
    await cli(dir, "update", "--all", "--yes", "--skip-install");
    expect(read(file)).toContain("// mine"); // locally modified: --yes skips
    await cli(dir, "update", "button", "--yes", "--overwrite", "--skip-install");
    expect(read(file)).toContain("// upstream 2");
    expect(read(file)).not.toContain("// mine");
  } finally {
    writeFileSync(itemPath, original);
  }
}, 30_000);

test("errors: unknown name, React 18, unreachable registry", async () => {
  const dir = project("errors", FIXTURES.vite!);
  await cli(dir, "init", "--yes", "--skip-install", "--registry", registry);
  const typo = await cli(dir, "add", "buton", "--yes");
  expect(typo).toMatchObject({ code: 1 });
  expect(typo.out).toContain("Did you mean: button");

  const old = project("react18", FIXTURES.vite!, "^18.3.0");
  expect((await cli(old, "init", "--yes", "--registry", registry)).out).toContain("React 19 is required");
  expect(await cli(dir, "list", "--registry", "http://localhost:1")).toMatchObject({ code: 2 });

  const listed = JSON.parse((await cli(dir, "list", "--json")).out);
  expect(listed).toHaveLength(20);
  expect((await cli(dir, "search", "modal")).out).toContain("dialog");
}, 30_000);

test("core helpers", () => {
  const aliases = { ui: "~/ui", utils: "~/lib/utils", lib: "~/lib", hooks: "~/hooks" };
  const src = '"use client";\n\nimport { cn } from "@drakaniia/ui/lib/cn";\nimport { Button } from "@drakaniia/ui/button";\n';
  expect(transform(src, { aliases, rsc: false })).toBe('import { cn } from "~/lib/utils";\nimport { Button } from "~/ui/button";\n');
  expect(transform(src, { aliases, rsc: true })).toStartWith('"use client"');

  const once = upsertBlock('@import "tailwindcss";\nbody {}\n', ":root { --a: 1; }");
  expect(once).toBe('@import "tailwindcss";\n\n/* drakaniia:start */\n:root { --a: 1; }\n/* drakaniia:end */\nbody {}\n');
  expect(upsertBlock(once, ":root { --a: 2; }")).toBe(once.replace("--a: 1", "--a: 2"));

  expect(() => safeTarget("/p", "/p/ui", "../../etc/x.tsx")).toThrow("unsafe");
  expect(() => safeTarget("/p", "/elsewhere", "x.tsx")).toThrow("outside the project");
  expect(parseJsonc('{ "u": "https://x//y", /* c */ "a": [1,], }')).toEqual({ u: "https://x//y", a: [1] });
});
