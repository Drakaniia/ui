import type { CSSProperties } from "react";

type CssVariableName = `--${string}`;

export type StyleWithCssVars<TName extends CssVariableName = CssVariableName> =
  CSSProperties & {
    readonly [Name in TName]?: string | number | undefined;
  };
