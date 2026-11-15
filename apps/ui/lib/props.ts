import type { AllHTMLAttributes, ComponentProps, JSXElementConstructor } from "react";

// What a component adds on top of native HTML attributes (variants, Radix state, asChild...).
// Props tables render this so they are not buried under hundreds of DOM attributes.
export type OwnProps<T extends JSXElementConstructor<any>> = Omit<
  ComponentProps<T>,
  keyof AllHTMLAttributes<HTMLElement> | "ref" | "key"
>;
