// Registry metadata per component. Dependencies and registryDependencies are
// derived from each file's imports by packages/registry, so they are not listed here.
// `parts` are extra files that ship with the component (not public entries).
export type Category = "form" | "overlay" | "layout" | "navigation" | "display" | "feedback";

export type ItemConfig = { category: Category; description: string; parts?: string[] };

export default {
  accordion: { category: "layout", description: "Vertically stacked, collapsible sections." },
  avatar: { category: "display", description: "Image with a fallback for user avatars." },
  button: { category: "form", description: "Button with dashed technical variants." },
  card: { category: "layout", description: "Container with header, content and footer slots." },
  carousel: {
    category: "display",
    description: "Carousel built on Embla, with controls.",
    parts: ["carousel-context", "carousel-controls"],
  },
  command: { category: "overlay", description: "Command menu built on cmdk." },
  dialog: { category: "overlay", description: "Modal dialog built on Radix." },
  "dropdown-menu": { category: "overlay", description: "Menu of actions opened from a trigger." },
  form: { category: "form", description: "Form fields wired to react-hook-form." },
  input: { category: "form", description: "Single-line text field." },
  kbd: { category: "display", description: "Keyboard key hint." },
  label: { category: "form", description: "Accessible label for form controls." },
  "navigation-menu": { category: "navigation", description: "Site navigation with dropdown panels." },
  pagination: { category: "navigation", description: "Page navigation links." },
  popover: { category: "overlay", description: "Floating panel anchored to a trigger." },
  "scroll-area": { category: "layout", description: "Scroll container with styled scrollbars." },
  separator: { category: "layout", description: "Visual divider between content." },
  sonner: { category: "feedback", description: "Toast notifications built on Sonner." },
  textarea: { category: "form", description: "Multi-line text field." },
  tooltip: { category: "overlay", description: "Hint shown on hover or focus." },
} satisfies Record<string, ItemConfig> as Record<string, ItemConfig>;
