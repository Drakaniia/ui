# @drakaniia/ui: Component Library, Registry and CLI Spec

Status: Draft v1 (from the requirements interview, 2026-11-15)
Owner: Drakaniia (Alistair)
Repo: `Portfolio-Web-v4` (to become a monorepo)

## 1. Summary

Turn the portfolio's UI primitives (`src/components/ui`) into a public React component library under the `@drakaniia` npm scope. It is distributed in **two ways**:

1. **A real npm package**, `@drakaniia/ui`. Users install it with npm/pnpm/yarn/bun and import compiled components through per-component subpath exports.
2. **A shadcn-style copy CLI**, `@drakaniia/cli` (bin: `drakaniia`). It copies component **source** into the user's project, rewrites import aliases and installs the npm dependencies. It reads a **custom registry format** (not shadcn-compatible) served from `https://ui.drakaniia.com/r/...`.

The docs and registry site lives at **`ui.drakaniia.com`**. It is built from the same repo, which is restructured into a **Bun-workspaces monorepo**. The portfolio (`drakaniia.com`) **dogfoods** `@drakaniia/ui` through `workspace:*`, so there is one source of truth for every component.

Before v1, every primitive gets a **design-language pass** to a consistent **"dashed technical"** aesthetic. Several gap primitives are also added.

## 2. Goals and non-goals

### Goals
- `npm i @drakaniia/ui` (or the pnpm/yarn/bun equivalent) works in any supported React 19 + Tailwind v4 project.
- `npx @drakaniia/cli init` followed by `npx @drakaniia/cli add button card` copies working source into a project for each of the six supported frameworks.
- One source of truth: `packages/ui/src` feeds the npm build, the registry JSON, the docs demos and the portfolio.
- The library has a distinctive, consistent visual identity (dashed technical).
- Releases are automated, versioned and reproducible (Changesets + GitHub Actions + npm provenance).

### Non-goals (v1)
- Compatibility with the official `shadcn` CLI (the registry format is deliberately custom).
- Page-section "blocks" (hero, navbar, footer and similar) and the portfolio's bespoke components (charts, contribution graph, text-flip, backgrounds, MDX blocks). These are candidates for later releases.
- React 18 support.
- A precompiled CSS stylesheet for non-Tailwind users.
- Telemetry of any kind.
- Third-party or private registries in the CLI.

## 3. Decisions log (from the interview)

| Topic | Decision |
|---|---|
| Distribution | Real npm package **and** a custom shadcn-style copy CLI |
| Hosting | Subdomain `ui.drakaniia.com`, same repo |
| Scope of components | UI primitives (current `src/components/ui`) plus common gaps |
| Namespace | `@drakaniia` |
| Repo structure | Full monorepo (Bun workspaces, Turborepo optional) |
| Package names | `@drakaniia/ui` (components), `@drakaniia/cli` (bin `drakaniia`) |
| Styling | Tailwind v4 required by consumers |
| Identity | Design-language pass, **dashed technical** style |
| Dogfooding | Portfolio consumes `@drakaniia/ui` via `workspace:*`; old `src/components/ui` deleted |
| CLI commands | `init`, `add`, `diff`/`update`, `remove`, `list`/`search`, interactive picker |
| CLI source | Remote registry JSON fetched at run time |
| Registry format | Custom (not the shadcn schema) |
| Frameworks | Next App Router, Next Pages Router, Vite + React, React Router v7/Remix, TanStack Start, Astro (React islands) |
| React | 19 only (ref as prop, no `forwardRef`) |
| Docs features | Live preview + code tabs, package-manager tabs, auto props tables, theme customizer, ⌘K search, llms.txt |
| Releases | Changesets + GitHub Actions, npm provenance |
| Imports | Subpath exports only (`@drakaniia/ui/button`) |
| CSS tokens | shadcn token names (`--background`, `--primary`, `--radius`, ...) |
| v1 primitives | Existing 20 + badge, checkbox, switch, select, tabs, sheet, skeleton, radio-group, alert, toggle |
| File conflicts | Prompt per file; `--overwrite` / `--yes` flags |
| Existing shadcn `components.json` | Reuse its aliases, CSS path and `cn` util |
| Dependencies | Core libs as deps; heavy ones as optional peers; react/react-dom/tailwindcss as peers |
| Deploy | Two Vercel projects (web, ui) from one repo |
| Quality gates | Component unit tests, visual regression, typecheck + build + publint/attw, CLI fixture tests |
| Telemetry | None |
| Phasing | Five milestones (see §12) |
| Default copy path | `components/ui` (shared with shadcn) |
| Build tooling | `tsdown` (packages), `commander` + `@clack/prompts` (CLI) |

## 4. Current state (findings from the codebase)

- Single Next.js 16 app (`package.json` name `fumadocs`), Bun, Tailwind v4, fumadocs, Prisma (build runs `prisma generate && prisma migrate deploy`). Deployed on Vercel at `drakaniia.com`.
- `components.json` already uses the shadcn `new-york` style and consumes `@animate-ui` and `@ncdai` registries.
- `src/components/ui` has 22 files: accordion, avatar, button, card, carousel (+ `carousel-context`, `carousel-controls`), command, dialog, dropdown-menu, form, input, kbd, label, navigation-menu, pagination, popover, scroll-area, separator, sonner, textarea, tooltip.
- Primitives use the unified `radix-ui` package, `class-variance-authority`, `clsx`/`tailwind-merge`, `cmdk`, `embla-carousel-react`, `react-hook-form`, `sonner` and `lucide-react`.
- **Coupling issues to resolve during extraction:**
  - `sonner.tsx` imports `useTheme` from `next-themes`. This is framework coupling and must become a `theme` prop or an adapter.
  - `popover.tsx` imports `cn` from `@/lib/ui/cn`, while every other file uses `@/lib/utils`. Unify both on one `cn`.
  - `button.tsx` still uses `React.forwardRef`. Convert it to React 19 ref-as-prop.
  - Internal cross-imports must become registry dependencies: `command → dialog`, `form → label`, `pagination → button`, `carousel-controls → button`.
- Button's `default` and `outline` variants are identical: both use the dashed-border accent style. This is the seed of the "dashed technical" language, and the duplication should be resolved in the design pass.
- The theme is split across `src/styles/{theme,tokens,utilities,base,components,markdown}.css` and also imports `fumadocs-ui/css/shadcn.css` + `preset.css`. Tokens beyond stock shadcn include `--edge`, `--popover-border`, `--accent2`, `--info`, `--success`, `--link`, `--shadow-popover`, `--code-*`, `--selection-*`, `--brand-*` and `--heatmap-*`. The library theme must be **independent of fumadocs CSS** and limited to the tokens the primitives actually need.
- The working tree has uncommitted changes (`bun.lock`, `package.json`, `Footer.tsx`, `Providers.tsx`, `ScrollToTop.tsx`). Commit or stash them before the monorepo move.

## 5. Target monorepo layout

```
Portfolio-Web-v4/
├── apps/
│   ├── web/                 # Current portfolio (drakaniia.com), moved with `git mv` to keep history
│   │   ├── src/ public/ package/ (prisma, scripts, docs)
│   │   ├── next.config.mjs  prisma.config.ts  components.json  vercel.json
│   │   └── package.json     # depends on "@drakaniia/ui": "workspace:*"
│   └── ui/                  # Docs + registry site (ui.drakaniia.com), Next.js + fumadocs
│       ├── content/docs/    # MDX docs per component
│       ├── src/app/r/       # Registry JSON routes (or static output in public/r)
│       └── demos/           # Demo files rendered in previews
├── packages/
│   ├── ui/                  # @drakaniia/ui (source of truth)
│   │   ├── src/components/<name>.tsx
│   │   ├── src/lib/cn.ts
│   │   ├── src/styles/theme.css   # tokens + @theme mapping, exported as @drakaniia/ui/theme.css
│   │   ├── registry.config.ts     # metadata per component (deps, registryDeps, category, description)
│   │   └── package.json
│   ├── cli/                 # @drakaniia/cli (bin: drakaniia)
│   │   ├── src/commands/{init,add,diff,update,remove,list,search}.ts
│   │   ├── src/frameworks/  # detection + per-framework adapters
│   │   └── test/fixtures/<framework>/
│   ├── registry/            # (internal) build script: packages/ui → registry JSON
│   └── tsconfig/            # shared tsconfig presets (optional: eslint-config)
├── .changeset/
├── .github/workflows/{ci.yml,release.yml}
├── package.json             # private root, "workspaces": ["apps/*", "packages/*"]
├── turbo.json               # optional task graph/caching
└── bun.lock
```

Notes:
- Root `package.json` is `private: true` and holds only shared dev tooling and scripts (`dev`, `build`, `test`, `lint`, `check-types`, `changeset`).
- `apps/web` keeps its Prisma build step. `apps/ui` must never run Prisma.
- `public/` and `src/app` stay at each Next app's own root, as Next.js requires.

## 6. `@drakaniia/ui` (npm package)

### 6.1 Consumption
```bash
npm i @drakaniia/ui        # or: pnpm add / yarn add / bun add
```
```css
/* app/globals.css */
@import "tailwindcss";
@import "@drakaniia/ui/theme.css";
@source "../node_modules/@drakaniia/ui/dist";
```
```tsx
import { Button } from "@drakaniia/ui/button";
import { Card, CardHeader, CardTitle } from "@drakaniia/ui/card";
```

### 6.2 Package shape
- ESM only, `"type": "module"`, `"sideEffects": ["**/*.css"]`.
- `exports` map: one subpath per component (`./button`, `./card`, ...), plus `./theme.css`, `./cn` (utility) and `./package.json`. **No root barrel.**
- Each entry ships `.js` + `.d.ts`. `"use client"` directives are preserved per file wherever a component uses hooks or Radix client APIs, so it works in RSC.
- Built with **tsdown**. Validated with **publint** and **@arethetypeswrong/cli** in CI.
- `files`: `dist`, `README.md`, `LICENSE`. License: MIT (matches the repo).

### 6.3 Dependencies
- **peerDependencies:** `react@^19`, `react-dom@^19`, `tailwindcss@^4`.
- **dependencies:** `radix-ui`, `class-variance-authority`, `clsx`, `tailwind-merge`, `lucide-react`.
- **optional peerDependencies** (`peerDependenciesMeta.optional: true`): `cmdk` (command), `embla-carousel-react` (carousel), `sonner` (sonner), `react-hook-form` + `@hookform/resolvers` (form), `motion` (only if a component uses it after the design pass).
- Each component's docs page lists the optional peer it needs. Importing such a subpath without the peer installed is expected to fail at build time.

### 6.4 Component API conventions
- React 19: `ref` is a normal prop, no `forwardRef`, `displayName` only where useful.
- Every root element has `data-slot="<name>"` (the current shadcn convention).
- `className` is merged through `cn()`. Variants use `cva`, and the `xxxVariants` export is kept (e.g. `buttonVariants`).
- `asChild` uses `Slot` from `radix-ui`, where it applies.
- No framework imports (no `next/*`, no `next-themes`). Sonner's `Toaster` takes a `theme` prop; docs show how to wire it to `next-themes` and other theme sources.

### 6.5 v1 component list (30)
Existing (20 public entries; `carousel-context` and `carousel-controls` fold into `carousel`):
accordion, avatar, button, card, carousel, command, dialog, dropdown-menu, form, input, kbd, label, navigation-menu, pagination, popover, scroll-area, separator, sonner, textarea, tooltip.

New gap primitives (10):
alert, badge, checkbox, radio-group, select, sheet, skeleton, switch, tabs, toggle.

### 6.6 Theme (`theme.css`)
- Uses **shadcn token names** so existing shadcn themes drop in: `--background`, `--foreground`, `--card(-foreground)`, `--popover(-foreground)`, `--primary(-foreground)`, `--secondary(-foreground)`, `--muted(-foreground)`, `--accent(-foreground)`, `--destructive`, `--border`, `--input`, `--ring`, `--radius`, `--chart-1..5`.
- Extra tokens the dashed style needs, documented as optional with sensible fallbacks: `--edge` (dashed border colour, falls back to `--border`), `--popover-border`, `--shadow-popover`, `--success`, `--info`.
- Includes the `@theme inline` mapping (`--color-*`), the light `:root` and the `.dark` palette (neutral base), plus the `@custom-variant dark` declaration.
- Portfolio-only tokens (`--brand-*`, `--heatmap-*`, `--code-*`, `--selection-*`, `--link`, `--accent2`) stay in `apps/web` and are **not** part of the library.
- Keyframe utilities the primitives need (accordion/collapsible, fade) ship in `theme.css`. `tw-animate-css` is documented as a requirement, or replaced with self-contained keyframes (decide in M2).

## 7. Design language: "dashed technical"

Target aesthetic, evolved from the current Button:
- **Borders:** 1px **dashed** using `--edge` (≈ `black/10` light, `white/10` dark) on surfaces such as buttons (default/outline), inputs, cards, popovers, dialogs, tabs lists and toggles. Solid borders only where dashed hurts legibility (e.g. checkbox/radio boxes; decide per component).
- **Fills:** subtle `bg-accent` surfaces with `hover:bg-accent/50`. Dark mode uses `bg-input/30` → `hover:bg-input/50`.
- **Palette:** neutral base. Colour comes only from semantic tokens (destructive, success, info).
- **Radius:** small (`rounded-md` controls, `rounded-xl` cards). Driven by `--radius`.
- **Typography:** Geist Sans/Mono via `--font-sans`/`--font-mono`; `text-sm font-medium` controls.
- **Focus:** `focus-visible:ring-[3px] ring-ring/50` plus a border shift. `aria-invalid` gets destructive ring/border.
- **Motion:** restrained. Radix/tw-animate enter and exit animations only; no springy motion by default.
- **Variant cleanup:** Button `default` and `outline` are currently identical. Define `default` as the dashed accent and `outline` as a transparent background with a dashed border (final values decided in M2 and recorded in docs).
- Every primitive must look correct in light and dark mode. This is enforced by visual regression (§11).

## 8. Registry (custom format)

### 8.1 Endpoints (static JSON, served from `apps/ui`)
- `GET https://ui.drakaniia.com/r/index.json`: the catalog.
- `GET https://ui.drakaniia.com/r/{name}.json`: a single item.
- `GET https://ui.drakaniia.com/r/v/{version}/{name}.json`: a pinned, immutable snapshot per released package version (enables reproducible `add` and `diff` against a known base).
- Served with `Content-Type: application/json`, `Access-Control-Allow-Origin: *` and long cache headers on versioned paths. Unversioned paths get a short cache with `stale-while-revalidate`.

### 8.2 `index.json` (draft)
```json
{
  "$format": "drakaniia-registry@1",
  "version": "1.0.0",
  "base": {
    "files": ["lib/cn.ts"],
    "css": "theme.css",
    "dependencies": ["clsx", "tailwind-merge", "class-variance-authority"]
  },
  "items": [
    { "name": "button", "title": "Button", "category": "form", "description": "...", "new": false }
  ]
}
```

### 8.3 `{name}.json` (draft)
```json
{
  "$format": "drakaniia-registry@1",
  "name": "command",
  "version": "1.0.0",
  "title": "Command",
  "description": "Command menu built on cmdk.",
  "category": "overlay",
  "client": true,
  "dependencies": ["cmdk", "radix-ui", "lucide-react"],
  "devDependencies": [],
  "registryDependencies": ["dialog"],
  "files": [
    {
      "path": "components/ui/command.tsx",
      "target": "ui",
      "content": "...source with canonical @drakaniia aliases...",
      "sha256": "..."
    }
  ],
  "css": { "vars": {}, "keyframes": [] },
  "docs": "https://ui.drakaniia.com/docs/components/command"
}
```
- **Canonical aliases in source:** files use placeholder import specifiers, e.g. `@drakaniia/ui/lib/cn` → rewritten to the user's `utils` alias, and `@drakaniia/ui/<name>` → rewritten to the user's `ui` alias + `/<name>`.
- `client: true` tells the CLI to keep or insert `"use client"` for RSC frameworks and strip it for frameworks where it is noise (optional; keeping it is harmless).
- `sha256` per file lets `diff`/`update` detect local modifications.
- The format is versioned through `$format`. The CLI refuses unknown major versions with a clear "update the CLI" message.

### 8.4 Build
- `packages/registry` script (run in `apps/ui` prebuild): reads `packages/ui/registry.config.ts` + `src/components/*.tsx`, resolves registryDependencies from internal imports (and fails if any are undeclared), writes `apps/ui/public/r/**`.
- CI check: the registry output must be reproducible, i.e. the build is deterministic and versioned snapshots are never mutated.

## 9. `@drakaniia/cli`

### 9.1 Invocation
```bash
npx @drakaniia/cli@latest init
pnpm dlx @drakaniia/cli add button card
bunx @drakaniia/cli add            # interactive picker
yarn dlx @drakaniia/cli diff button
```
Built with **commander** (argument parsing) + **@clack/prompts** (UX). Bundled with tsdown into a single ESM bin. Node ≥ 20 (matches `engines` policy; confirm). No telemetry.

### 9.2 Config file: `drakaniia.json` (project root)
```json
{
  "$schema": "https://ui.drakaniia.com/schema/config.json",
  "framework": "next-app",
  "rsc": true,
  "tsx": true,
  "css": "src/app/globals.css",
  "aliases": {
    "ui": "@/components/ui",
    "utils": "@/lib/utils",
    "lib": "@/lib",
    "hooks": "@/hooks"
  },
  "registry": "https://ui.drakaniia.com/r",
  "installed": { "button": { "version": "1.0.0", "files": { "components/ui/button.tsx": "<sha256>" } } }
}
```
- `installed` records the version and the original hash of each copied file, used by `diff`, `update` and `remove`.

### 9.3 Commands

**`init`**
- Detects the **package manager** from the lockfile (`bun.lock(b)`, `pnpm-lock.yaml`, `yarn.lock`, `package-lock.json`) and falls back to the `npm_config_user_agent` env var, then to a prompt.
- Detects the **framework** (§9.4). It verifies React 19 and Tailwind v4 and fails with an actionable message otherwise (Tailwind v3 is out of scope).
- If `components.json` (shadcn) exists, it **reuses** `aliases`, `tailwind.css`, `rsc` and `tsx`, and reuses the existing `cn` util at the `utils` alias instead of writing a new one.
- Resolves TS path aliases from `tsconfig.json`/`jsconfig.json` (`compilerOptions.paths`). If none exist (common in Vite), it offers to add `@/*` and the matching bundler alias.
- Writes `drakaniia.json` and the `cn` util (if missing), injects the `theme.css` tokens into the CSS entry (idempotently, inside marked `/* drakaniia:start */ ... /* drakaniia:end */` blocks), and installs the base dependencies.
- Flags: `--yes`, `--cwd <path>`, `--framework <id>`, `--css <path>`, `--force` (re-run init).

**`add [names...]`**
- With no names, it opens a multi-select **interactive picker** grouped by category, with search.
- Fetches items and resolves `registryDependencies` transitively (deduplicated, topologically ordered).
- Rewrites canonical aliases to the project's aliases, handles `"use client"` per framework, and writes files to `aliases.ui` (default `components/ui`).
- **Conflict handling:** when a target file exists, it prompts per file with *overwrite / skip / show diff*. `--overwrite` overwrites all; `--yes` accepts defaults non-interactively (defaults to skip for existing files unless `--overwrite`).
- Installs npm `dependencies`/`devDependencies` with the detected package manager in a single install call, and skips packages already present at a compatible range.
- Merges any `css.vars`/keyframes into the CSS entry idempotently.
- Updates `installed` in `drakaniia.json`.
- Flags: `--yes`, `--overwrite`, `--path <dir>`, `--cwd`, `--dry-run` (prints the planned file writes and installs).

**`diff [name]`**
- With no name, it lists installed components that have upstream changes (compares the installed version against the latest).
- With a name, it shows a unified, coloured diff between the local file and the latest upstream, with aliases normalised before diffing so the rewrite does not produce noise.
- It distinguishes **local modifications** (local hash ≠ recorded hash) from **upstream changes** (latest ≠ installed version).

**`update [names...]`**
- Applies upstream changes. If a file has local modifications, it shows the diff and prompts *overwrite / skip / write `.new` file next to it*. `--all`, `--yes` and `--overwrite` are supported.

**`remove <names...>`**
- Deletes the copied files recorded in `installed`. It warns if other installed components depend on the target (reverse registryDependencies) and requires `--force` to proceed.
- It offers to uninstall npm deps no longer used by any installed component (an opt-in prompt; never automatic).
- It refuses to delete files whose hash changed unless the user confirms.

**`list` / `search <query>`**
- `list` shows all components with category, an installed marker and installed vs latest version.
- `search` does a fuzzy match on name, title and description.
- `--json` output for both, for scripting and AI agents.

### 9.4 Framework detection and adapters

| Framework id | Detection signal | RSC | Default CSS entry | Notes |
|---|---|---|---|---|
| `next-app` | `next` dep + `app/` or `src/app/` | yes | `app/globals.css` | keep `"use client"` |
| `next-pages` | `next` dep + `pages/` only | no | `styles/globals.css` | |
| `vite` | `vite` + `@vitejs/plugin-react*` | no | `src/index.css` | may need `@/*` alias in tsconfig + vite config |
| `react-router` | `@react-router/dev` (or `@remix-run/*`) | no | `app/app.css` | framework mode |
| `tanstack-start` | `@tanstack/react-start` | no (v1) | `src/styles/app.css` (detect) | verify CSS entry convention at build time |
| `astro` | `astro` + `@astrojs/react` | no | `src/styles/global.css` | warn if `@astrojs/react` is missing; components used as islands (`client:*`) |

Monorepo-aware: `--cwd` targets a workspace package, and detection walks up for the lockfile but reads `package.json`/`tsconfig` from the cwd.

### 9.5 Errors and edge cases
- Offline or registry unreachable: clear error with the URL and status; non-zero exit. (Remote-only by decision; no bundled fallback.)
- Unknown component name: suggest the closest matches.
- Registry `$format` major newer than the CLI supports: tell the user to upgrade the CLI.
- Missing `drakaniia.json` on `add`/`diff`/`update`/`remove`: offer to run `init`.
- Windows paths: normalise separators and preserve each file's existing line endings when overwriting (the repo itself is developed on Windows).
- Dirty git working tree: warn (do not block) before `add --overwrite`, `update` or `remove`.
- Never write outside the project root. Reject registry file paths containing `..` or absolute paths (path-traversal guard).
- Exit codes: 0 success, 1 user/validation error, 2 network/registry error.

## 10. Docs site: `apps/ui` (`ui.drakaniia.com`)

Stack: Next.js 16 + fumadocs + Tailwind v4, consuming `@drakaniia/ui` via `workspace:*` and serving `/r/**`.

Pages:
- `/`: landing page (library pitch, quick start, component grid).
- `/docs`: Introduction, Installation (npm package path **and** CLI path), Theming, CLI reference, Framework guides (one per supported framework), Changelog.
- `/docs/components/<name>`: one page per primitive.

Per-component page must include:
- **Live preview + code tabs** (the demo file is the source of truth; the code tab shows the demo source).
- **Install tabs:** "CLI" (`npx`/`pnpm dlx`/`yarn dlx`/`bunx` `@drakaniia/cli add <name>`) and "npm" (`npm i`/`pnpm add`/`yarn add`/`bun add` `@drakaniia/ui` + the optional peer, if any).
- **Usage** snippet (import + minimal JSX).
- **Auto-generated props table** from TypeScript types (e.g. `fumadocs-typescript` / `react-docgen-typescript`), including cva variant options.
- Examples (variants, sizes, states), plus accessibility notes inherited from Radix.

Site-wide:
- **Theme customizer:** pick radius, base colour, border style (dashed/solid) and light/dark previews; copy the resulting CSS variables block (compatible with `theme.css`).
- **⌘K search** (fumadocs search).
- **llms.txt / llms-full.txt** plus a `.md` route per doc page (mirrors the portfolio's existing `(llms)` routes).
- Dark mode toggle; the site itself uses the library's own primitives.
- Registry JSON is linked from each component page ("View JSON").

## 11. Quality gates (required before any release)

1. **Typecheck + build + publint + attw** for `packages/ui` and `packages/cli`; typecheck both apps.
2. **Component unit tests:** Testing Library (with `bun test` + happy-dom, or Vitest if Bun is insufficient) for render, variants, `asChild`, keyboard interaction for interactive primitives, and controlled/uncontrolled behaviour.
3. **Visual regression:** Playwright screenshots of every docs demo in **light and dark** mode, with baselines committed. CI fails on diffs over the threshold.
4. **CLI fixture tests:** one minimal fixture project per supported framework under `packages/cli/test/fixtures/`. Run `init` → `add button command form` (exercises registryDependencies + optional peers) → typecheck the fixture → `diff` → `remove`. They run against a local registry server built from the current commit, not production.
5. Lint + format (existing ESLint/Prettier configs moved to shared presets).

Not required for v1 (deferred): automated axe accessibility checks in CI.

## 12. Milestones

**M1: Monorepo move (portfolio unchanged).**
- Commit or stash the current dirty tree first.
- `git mv` the app into `apps/web`; add the root workspace `package.json`, shared tsconfig and optional `turbo.json`.
- Fix the Vercel project root (`apps/web`), the Prisma paths, `.github` workflows and scripts.
- Done when: `drakaniia.com` deploys identically, `bun run build/test/lint/check-types` pass from the root, and the Prisma migrate step still works.

**M2: `packages/ui` + dogfood.**
- Extract the 20 primitives; unify `cn`; remove the `next-themes` coupling; convert to React 19 refs; standalone `theme.css`.
- Design-language pass (§7) + the 10 new gap primitives.
- `apps/web` switches to `@drakaniia/ui/*` imports; delete `apps/web/src/components/ui`. Portfolio-specific tokens stay in `apps/web`.
- Unit tests + tsdown build + publint/attw green.
- Done when: the portfolio renders with no visual regressions beyond the intended design changes, verified by screenshot review.

**M3: Registry + CLI.**
- Registry format v1 + build script; `drakaniia.json` schema.
- All CLI commands (§9.3) + framework adapters (§9.4) + fixture tests.
- Done when: the fixture suite passes on CI for all six frameworks (Linux; Windows smoke run recommended).

**M4: Docs site (`apps/ui`).**
- Second Vercel project → `ui.drakaniia.com` (DNS CNAME), with an ignored-build step so it builds only when `apps/ui`, `packages/*` or the registry change (and likewise for `apps/web`).
- All docs features (§10) + visual regression baselines.

**M5: Publish v1.**
- npm org `@drakaniia` created; `NPM_TOKEN` (or trusted publishing/OIDC) configured; Changesets release workflow publishes with `--provenance`.
- Versioned registry snapshot `/r/v/1.0.0/**` deployed together with the npm release.
- README files for each package; portfolio links to the library (nav/footer/projects entry).

## 13. Release and versioning

- **Changesets** in `.changeset/`; `@drakaniia/ui` and `@drakaniia/cli` are versioned **independently**. (Alternative: fixed/linked; see the open questions.)
- `release.yml`: on push to `main`, the Changesets action opens or updates a "Version Packages" PR; merging it publishes to npm with provenance and creates GitHub releases.
- Registry versioned snapshots are generated from the `@drakaniia/ui` version at release time; unversioned `/r/*` always tracks the latest release, not unreleased `main`. (Confirm in the open questions.)
- Pre-1.0 releases use `0.x` with a `next` dist-tag until M5.

## 14. Security and trust

- The CLI only fetches from the configured `registry` URL (default `https://ui.drakaniia.com/r`), over HTTPS.
- Path-traversal guard on every file target; writes stay confined to the project root.
- No post-install scripts in either package.
- npm provenance on all publishes; 2FA on the npm account/org.
- `apps/ui` must not inherit the portfolio's auth/DB env vars or its CORS rules. It needs its own `next.config` headers, including CORS `*` for `/r/**`.

## 15. Acceptance criteria (v1)

- [ ] `bun add @drakaniia/ui` in a fresh Next 16 App Router + Tailwind v4 app, then importing `@drakaniia/ui/button` and `theme.css`, renders correctly in light and dark mode with no console errors in RSC.
- [ ] The same works in Vite + React 19.
- [ ] `npx @drakaniia/cli init && npx @drakaniia/cli add command` in each of the six fixture frameworks produces type-checking code, installs `cmdk`, and also copies `dialog` (registryDependency).
- [ ] Running `add` on an existing file prompts per file; `--overwrite` and `--yes` behave as specified.
- [ ] `diff` shows no noise for an unmodified file; `update` preserves local edits via the prompt.
- [ ] `remove dialog` warns while `command` is installed.
- [ ] An existing shadcn `components.json` is detected and its aliases are reused.
- [ ] `ui.drakaniia.com` has a page for each of the 30 components with preview, code, install tabs and a props table; the theme customizer and ⌘K search work; `llms.txt` is served.
- [ ] `drakaniia.com` consumes `@drakaniia/ui` and the old `components/ui` folder is gone.
- [ ] CI is green on typecheck, build, publint/attw, unit, visual regression and CLI fixture suites; the Changesets release publishes with provenance.

## 16. Open questions / to decide during implementation

1. **Turborepo:** adopt it for caching, or rely on plain `bun --filter` scripts?
2. **Versioning strategy:** independent (current assumption) or linked versions for `ui` and `cli`?
3. **Registry tracking:** should unversioned `/r/*` follow the latest npm release (assumed) or `main`?
4. **`tw-animate-css`:** required peer or replaced by keyframes bundled in `theme.css`?
5. **Dashed vs solid per component:** final list (checkbox, radio, switch, separator, skeleton are likely solid/none).
6. **Button variants:** final distinction between `default` and `outline`, and whether to add a `primary` filled variant.
7. **TanStack Start + RSC:** treat as non-RSC in v1 (assumed); revisit when TanStack's RSC support stabilises.
8. **Minimum Node for the CLI:** the repo pins Node ≥ 22.12 for the app; the CLI should probably support Node ≥ 20 for wider reach.
9. **Unit test runner:** `bun test` + happy-dom vs Vitest (decide after a spike with Radix portals).
10. **Visual regression hosting:** baselines in git vs a service (Chromatic/Argos/Lost Pixel).
11. **Accessibility checks:** deferred for v1; reconsider adding axe to the Playwright run since it is cheap once Playwright exists.
12. **Portfolio-specific components** (charts, contribution graph, text-flip, icon-swap, backgrounds): roadmap for v1.x/v2 as a second category?
13. **npm org availability:** confirm that the `@drakaniia` scope is free or owned, and decide between an npm token and OIDC trusted publishing.
