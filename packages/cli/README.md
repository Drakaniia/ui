# @drakaniia/cli

Copies [@drakaniia/ui](https://alistair.runs-on.dev/ui) components into your project as source you own. It works with Next.js (App and Pages Router), Vite, React Router, TanStack Start and Astro, and reuses the aliases from an existing shadcn `components.json`.

```sh
npx @drakaniia/cli@latest init
npx @drakaniia/cli@latest add button command
```

`add` also copies registry dependencies (for example `dialog` for `command`) and installs npm dependencies with your package manager.

## Commands

- `init`: writes `drakaniia.json` and the `cn` helper, adds theme tokens to your CSS and installs base dependencies.
- `add [names...]`: copies components; with no names it opens a picker.
- `diff [name]`: shows upstream changes against your copies.
- `update [names...]`: applies upstream changes and asks before overwriting local edits.
- `remove <names...>`: deletes copied files and warns if another component depends on them.
- `list` / `search <query>`: browses the registry (`--json` for scripts).

Common flags: `--yes`, `--overwrite`, `--cwd <path>`, `--dry-run`, `--skip-install`, `--registry <url>`. Full reference: [alistair.runs-on.dev/ui/docs/cli](https://alistair.runs-on.dev/ui/docs/cli).

To pin to a release, point the registry at its snapshot: `--registry https://alistair.runs-on.dev/ui/r/v/1.0.0`.

Requires Node 20.12 or later. Exit codes: `0` success, `1` usage or validation error, `2` network or registry error.

## License

MIT
