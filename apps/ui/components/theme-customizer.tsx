"use client";

import { Button } from "@drakaniia/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@drakaniia/ui/card";
import { Input } from "@drakaniia/ui/input";
import { Kbd } from "@drakaniia/ui/kbd";
import { Label } from "@drakaniia/ui/label";
import { cn } from "@drakaniia/ui/cn";
import { type CSSProperties, type ReactNode, useState } from "react";

// Base greys share the neutral lightness steps; each base only changes chroma and hue.
// ponytail: one chroma per base, not Tailwind's exact per-step palettes; good enough for a starting point.
const bases = { neutral: [0, 0], zinc: [0.006, 286], slate: [0.02, 257], stone: [0.006, 56], gray: [0.012, 264] };
type Base = keyof typeof bases;
const steps: [token: string, light: number, dark: number][] = [
  ["background", 1, 0.145],
  ["foreground", 0.145, 0.985],
  ["card", 1, 0.205],
  ["card-foreground", 0.145, 0.985],
  ["popover", 1, 0.205],
  ["popover-foreground", 0.145, 0.985],
  ["primary", 0.205, 0.922],
  ["primary-foreground", 0.985, 0.205],
  ["secondary", 0.97, 0.269],
  ["secondary-foreground", 0.205, 0.985],
  ["muted", 0.97, 0.269],
  ["muted-foreground", 0.556, 0.708],
  ["accent", 0.97, 0.269],
  ["accent-foreground", 0.205, 0.985],
  ["border", 0.922, -1],
  ["input", 0.922, -1],
  ["ring", 0.708, 0.556],
];
const darkAlpha: Record<string, string> = { border: "oklch(1 0 0 / 10%)", input: "oklch(1 0 0 / 15%)" };
const radii = ["0", "0.3", "0.5", "0.625", "0.75", "1"];

function palette(base: Base, dark: boolean, radius: string) {
  const [c, h] = bases[base];
  const vars: Record<string, string> = { "--radius": `${radius}rem` };
  for (const [token, light, darkL] of steps) {
    const l = dark ? darkL : light;
    vars[`--${token}`] = l < 0 ? (darkAlpha[token] ?? "") : `oklch(${l} ${l >= 0.98 ? 0 : c} ${h})`;
  }
  // Re-declared so it resolves against this palette, not the page's.
  vars["--edge"] = `color-mix(in oklab, var(--foreground) ${dark ? 10 : 12}%, var(--background))`;
  return vars;
}

const block = (selector: string, vars: Record<string, string>) =>
  `${selector} {\n${Object.entries(vars)
    .map(([k, v]) => `  ${k}: ${v};`)
    .join("\n")}\n}`;

export function ThemeCustomizer() {
  const [base, setBase] = useState<Base>("neutral");
  const [radius, setRadius] = useState("0.625");
  const [solid, setSolid] = useState(false);
  const [dark, setDark] = useState(false);
  const [copied, setCopied] = useState(false);

  const { "--radius": _, ...darkVars } = palette(base, true, radius);
  const css = [
    block(":root", palette(base, false, radius)),
    block(".dark", darkVars),
    solid ? "/* Solid instead of dashed borders */\n[data-slot].border-dashed {\n  border-style: solid;\n}" : "",
  ]
    .filter(Boolean)
    .join("\n\n");

  const option = <T,>(value: T, current: T, set: (v: T) => void, label: string) => (
    <Button key={label} size="sm" variant={value === current ? "default" : "ghost"} onClick={() => set(value)}>
      {label}
    </Button>
  );

  return (
    <div className="not-prose grid gap-4">
      <div className="grid gap-3 text-sm">
        <Row label="Base">{(Object.keys(bases) as Base[]).map((b) => option(b, base, setBase, b))}</Row>
        <Row label="Radius">{radii.map((r) => option(r, radius, setRadius, r))}</Row>
        <Row label="Borders">
          {option(false, solid, setSolid, "dashed")}
          {option(true, solid, setSolid, "solid")}
        </Row>
        <Row label="Preview">
          {option(false, dark, setDark, "light")}
          {option(true, dark, setDark, "dark")}
        </Row>
      </div>

      <div
        data-theme-preview
        style={palette(base, dark, radius) as CSSProperties}
        className={cn(
          "rounded-xl bg-background p-6 text-foreground",
          dark && "dark",
          solid && "[&_[data-slot].border-dashed]:border-solid",
        )}
      >
        <Card className="mx-auto max-w-sm">
          <CardHeader>
            <CardTitle>Create project</CardTitle>
            <CardDescription>
              Press <Kbd>⌘</Kbd> <Kbd>Enter</Kbd> to deploy.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-2">
            <Label htmlFor="customizer-name">Name</Label>
            <Input id="customizer-name" placeholder="my-app" />
          </CardContent>
          <CardFooter className="gap-2">
            <Button>Deploy</Button>
            <Button variant="outline">Cancel</Button>
          </CardFooter>
        </Card>
      </div>

      <div className="relative">
        <pre className="max-h-80 overflow-auto rounded-xl border border-dashed border-fd-border bg-fd-secondary p-4 text-xs">
          {css}
        </pre>
        <Button
          size="sm"
          className="absolute top-2 right-2"
          onClick={() => navigator.clipboard.writeText(css).then(() => setCopied(true))}
          onBlur={() => setCopied(false)}
        >
          {copied ? "Copied" : "Copy CSS"}
        </Button>
      </div>
    </div>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center gap-1">
      <span className="w-20 text-fd-muted-foreground">{label}</span>
      {children}
    </div>
  );
}
