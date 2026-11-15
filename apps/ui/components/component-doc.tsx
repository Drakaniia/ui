import { readFileSync } from "node:fs";
import { join } from "node:path";
import uiPkg from "@drakaniia/ui/package.json";
import { ServerCodeBlock } from "fumadocs-ui/components/codeblock.rsc";
import { Tab, Tabs } from "fumadocs-ui/components/tabs";
import { createGenerator } from "fumadocs-typescript";
import { AutoTypeTable } from "fumadocs-typescript/ui";
import type { ReactNode } from "react";
import { demoSource } from "@/lib/source";

const generator = createGenerator();
const optionalPeers = Object.keys(uiPkg.peerDependenciesMeta);
const pms = [
  ["npm", "npx", "npm i"],
  ["pnpm", "pnpm dlx", "pnpm add"],
  ["yarn", "yarn dlx", "yarn add"],
  ["bun", "bunx", "bun add"],
] as const;

/** Live demo + its source. `name` is the file in apps/ui/demos. */
export function Preview({ name, children }: { name: string; children: ReactNode }) {
  return (
    <Tabs items={["Preview", "Code"]}>
      <Tab value="Preview">
        <div data-preview className="not-prose flex min-h-56 flex-wrap items-center justify-center gap-4 p-6">
          {children}
        </div>
      </Tab>
      <Tab value="Code">
        <ServerCodeBlock lang="tsx" code={demoSource(name)} />
      </Tab>
    </Tabs>
  );
}

function PmTabs({ command }: { command: (pm: (typeof pms)[number]) => string }) {
  return (
    <Tabs groupId="pm" persist items={pms.map(([pm]) => pm)}>
      {pms.map((pm) => (
        <Tab key={pm[0]} value={pm[0]}>
          <ServerCodeBlock lang="bash" code={command(pm)} />
        </Tab>
      ))}
    </Tabs>
  );
}

/** CLI and npm install commands, including the optional peer the component needs. */
export function Install({ name }: { name: string }) {
  // public/r is written by the registry build that runs before dev/build.
  const item: { dependencies: string[] } = JSON.parse(
    readFileSync(join(process.cwd(), "public/r", `${name}.json`), "utf8"),
  );
  const peers = item.dependencies
    .map((d) => d.slice(0, d.lastIndexOf("@")))
    .filter((d) => optionalPeers.includes(d));
  const pkgs = ["@drakaniia/ui", ...peers].join(" ");
  return (
    <>
      <Tabs items={["CLI", "npm"]}>
        <Tab value="CLI">
          <PmTabs command={([, dlx]) => `${dlx} @drakaniia/cli add ${name}`} />
        </Tab>
        <Tab value="npm">
          <PmTabs command={([, , add]) => `${add} ${pkgs}`} />
          <p className="text-sm text-fd-muted-foreground">
            Import from <code>@drakaniia/ui/{name}</code>. See <a href="/docs/installation">Installation</a> for the
            theme setup.
          </p>
        </Tab>
      </Tabs>
      <p className="text-sm">
        <a href={`/r/${name}.json`}>View registry JSON</a>
      </p>
    </>
  );
}

/** Props table for `of`, exported from `@drakaniia/ui/<from>`, minus native HTML attributes. */
export function Props({ of, from }: { of: string; from: string }) {
  return (
    <AutoTypeTable
      generator={generator}
      path="lib/props.ts"
      name={of}
      type={`OwnProps<typeof import("@drakaniia/ui/${from}").${of}>`}
    />
  );
}
