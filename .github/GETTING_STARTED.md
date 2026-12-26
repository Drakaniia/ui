# Getting Started with @drakaniia/ui

Dashed, technical React 19 primitives built on **Radix UI** and **Tailwind CSS v4** — 1px dashed edges, subtle accent fills, a neutral palette, and restrained motion.

Use it as an **npm package** (`@drakaniia/ui`) with subpath imports, or **copy the source** into your project with `@drakaniia/cli`. Both share the same shadcn-compatible theme tokens.

---

## ✨ Features

- **Dashed technical aesthetic** — Crisp 1px dashed borders, neutral surfaces, subtle accents, and minimal motion.
- **Two ways to consume** — Install `@drakaniia/ui` for managed updates, or run `npx @drakaniia/cli add <name>` to own the source code.
- **Radix UI primitives** — Accessible keyboard navigation, focus management, and ARIA semantics out of the box.
- **Tailwind CSS v4 + shadcn tokens** — Uses standard shadcn CSS variable names and `.dark` mode, so existing themes work as-is.
- **React 19 native** — Built without `forwardRef`; `ref` is a regular prop.
- **Smart CLI workflow** — Detects framework and package manager, tracks local edits with hashes, and supports `diff`, `update`, and `remove`.
- **Framework guides** — Works with Next.js (App & Pages Router), Vite, React Router, TanStack Start, and Astro.
- **Versioned static registry** — Every release is frozen at `/r/v/<version>` for reproducible installs.

---

## Quick Start

**Requirements:** React 19, Tailwind CSS v4, and `tw-animate-css`.

### Option A — CLI (copy the source)

1. **Initialize in your project**

   ```bash
   npx @drakaniia/cli@latest init
   ```

   Detects your package manager and framework, reuses aliases from an existing shadcn `components.json`, writes `drakaniia.json` and a `cn` helper, injects theme tokens into your CSS entry, and installs base dependencies.

2. **Add components**

   ```bash
   npx @drakaniia/cli add button card
   ```

   Components are copied into your `ui` alias (`components/ui` by default) with their registry dependencies resolved automatically (for example, `dialog` for `command`).

### Option B — npm package

1. **Install**

   ```bash
   npm i @drakaniia/ui tw-animate-css
   ```

   Some components require optional peer dependencies (`cmdk`, `embla-carousel-react`, `react-hook-form`, `sonner`). Each component page lists what it needs.

2. **Add the theme**

   ```css
   /* app/globals.css */
   @import "tailwindcss";
   @import "tw-animate-css";
   @import "@drakaniia/ui/theme.css";
   @source "../node_modules/@drakaniia/ui";
   ```

   Adjust the `@source` path relative to your CSS entry so Tailwind scans the component classes.

3. **Import via subpath**

   ```tsx
   import { Button } from "@drakaniia/ui/button";

   export default function Page() {
     return <Button>Click me</Button>;
   }
   ```

   Every component has its own subpath — there is no root barrel export.

> Dark mode follows a `.dark` class on any ancestor (compatible with `next-themes` and most theme switchers).

---

## Components

20 accessible primitives available through both `@drakaniia/ui/<name>` and `npx @drakaniia/cli add <name>`:

| Layout & Display | Inputs & Forms | Overlays & Feedback | Navigation |
| --- | --- | --- | --- |
| `accordion` | `button` | `command` | `navigation-menu` |
| `avatar` | `form` | `dialog` | `pagination` |
| `card` | `input` | `dropdown-menu` | |
| `carousel` | `label` | `popover` | |
| `kbd` | `textarea` | `sonner` | |
| `scroll-area` | | `tooltip` | |
| `separator` | | | |

---

## CLI Reference

Run any command without installing globally:

```bash
npx @drakaniia/cli@latest <command>
```

| Command | Description |
| --- | --- |
| `init` | Writes `drakaniia.json` and the `cn` helper, adds theme tokens, and installs base deps |
| `add [names...]` | Copies components and their registry dependencies (interactive picker if omitted) |
| `diff [name]` | Shows upstream changes (lists installed components with updates if omitted) |
| `update [names...]` | Applies upstream changes, prompting before overwriting local edits (`--all` for everything) |
| `remove <names...>` | Deletes copied files and warns if another installed component depends on them |
| `list` / `search <query>` | Browses the registry (`--json` for scripts) |

Common flags: `-y, --yes`, `--overwrite`, `-f, --force`, `--cwd <path>`, `--framework <id>`, `--css <path>`, `--path <dir>`, `--dry-run`, `--skip-install`, `--registry <url>`.

The CLI reads static JSON from `https://alistair.runs-on.dev/ui/r/index.json` and `/r/<name>.json`. Pin a project to a specific release via `--registry https://alistair.runs-on.dev/ui/r/v/<version>` or the `registry` field in `drakaniia.json`.

See the full [CLI docs](https://alistair.runs-on.dev/ui/docs/cli) for `drakaniia.json` configuration and exit codes.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| **Primitives** | [Radix UI](https://www.radix-ui.com/) |
| **Styling** | [Tailwind CSS v4](https://tailwindcss.com/), `class-variance-authority`, `clsx`, `tailwind-merge` |
| **Icons** | [Lucide](https://lucide.dev/) |
| **Docs Site** | [Next.js 16](https://nextjs.org/), [Fumadocs](https://fumadocs.dev/) |
| **Tooling** | [Bun](https://bun.sh/), TypeScript 5, [Changesets](https://github.com/changesets/changesets) |

---

## Development

### Prerequisites

- **Bun** (`>= 1.1`)
- **Node.js** (`>= 20.12`, required for the published CLI target)

### Workspace Structure

```text
apps/
└── ui/              # Documentation & live component preview site (Next.js + Fumadocs)
packages/
├── ui/              # @drakaniia/ui — React 19 primitives & theme.css
├── cli/             # @drakaniia/cli — copy-to-project registry CLI
└── registry/        # @drakaniia/registry — builds static registry JSON
```

### Local Setup

```bash
git clone https://github.com/Drakaniia/ui.git
cd ui
bun install
bun --filter docs dev
```

The docs site runs at `http://localhost:3001`.

### Scripts

| Command | Description |
| --- | --- |
| `bun --filter docs dev` | Builds the registry into `apps/ui/public/r` and starts the docs site on port `3001` |
| `bun --filter docs build` | Builds the registry and production docs site |
| `bun run registry` | Builds the static component registry JSON |
| `bun --filter @drakaniia/ui build` | Builds the `@drakaniia/ui` package |
| `bun --filter @drakaniia/cli build` | Bundles the `@drakaniia/cli` binary |
| `bun test` | Runs package tests |
| `bun run check-types` | Type-checks workspaces |
| `bun run release:version` | Versions packages with Changesets and snapshots the registry |
| `bun run release:publish` | Publishes packages via Changesets |

---

## License

Open source under the [MIT License](../LICENSE).
