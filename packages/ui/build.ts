// Compiles src/ to dist/ (JS + .d.ts, one file per module so "use client" and shared
// contexts survive), adding the .js extensions Node ESM needs (e.g. Vitest externals).
// `--pack` (npm prepack) also points package.json at dist/; `--unpack` (postpack) restores it.
import { $ } from "bun";
import { copyFileSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";

const PKG = "package.json";
const ORIG = ".package.json.orig";

if (process.argv.includes("--unpack")) {
  renameSync(ORIG, PKG);
  process.exit(0);
}

rmSync("dist", { recursive: true, force: true });
await $`tsc --noEmit false --declaration --outDir dist`;
for (const f of new Bun.Glob("dist/**/*.{js,d.ts}").scanSync()) {
  const src = readFileSync(f, "utf8");
  writeFileSync(f, src.replace(/((?:from\s+|import\()["'])(\.{1,2}\/[^"']+?)(?<!\.js)(["'])/g, "$1$2.js$3"));
}

if (process.argv.includes("--pack")) {
  copyFileSync(PKG, ORIG);
  const pkg = JSON.parse(readFileSync(PKG, "utf8"));
  pkg.exports = pkg.publishConfig.exports;
  writeFileSync(PKG, `${JSON.stringify(pkg, null, 2)}\n`);
}
