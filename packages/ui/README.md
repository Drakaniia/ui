# @drakaniia/ui

Dashed, technical React primitives built on Radix and Tailwind CSS v4. Docs, live previews and a theme customizer are at [alistair.runs-on.dev/ui](https://alistair.runs-on.dev/ui).

Prefer to own the source? [`@drakaniia/cli`](https://www.npmjs.com/package/@drakaniia/cli) copies the same components into your project.

## Install

```sh
npm i @drakaniia/ui tw-animate-css
```

Requires React 19 and Tailwind CSS v4. Some components need an optional peer: `cmdk` (command), `embla-carousel-react` (carousel), `react-hook-form` (form), `sonner` (sonner).

## Setup

```css
/* app/globals.css */
@import "tailwindcss";
@import "tw-animate-css";
@import "@drakaniia/ui/theme.css";
@source "../node_modules/@drakaniia/ui";
```

`@source` lets Tailwind see the classes the components use; adjust the path to where your CSS file lives. Dark mode follows a `.dark` class on any ancestor.

## Use

```tsx
import { Button } from "@drakaniia/ui/button";

export default function Page() {
  return <Button>Click me</Button>;
}
```

Every component has its own subpath (`@drakaniia/ui/dialog`, `@drakaniia/ui/command`, …); there is no root import. `@drakaniia/ui/cn` exports the class-merging helper.

## License

MIT
