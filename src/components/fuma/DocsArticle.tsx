import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Edit } from "lucide-react";
import { type ComponentProps, forwardRef, type ReactNode } from "react";
import { docsCopy } from "./docs-copy";

export function EditOnGitHub(props: ComponentProps<"a">) {
  return (
    <a
      target="_blank"
      rel="noreferrer noopener"
      {...props}
      className={cn(
        buttonVariants({
          variant: "secondary",
          size: "sm",
          className: "not-prose gap-1.5",
        }),
        props.className,
      )}
    >
      {props.children ?? (
        <>
          <Edit className="size-3.5" />
          {docsCopy.editOnGithub}
        </>
      )}
    </a>
  );
}

export const DocsBody = forwardRef<
  HTMLDivElement,
  ComponentProps<"div"> & { prose?: boolean }
>(({ prose = true, ...props }, ref) => (
  <div
    ref={ref}
    {...props}
    className={cn(
      prose ? "prose" : "mx-auto w-full max-w-7xl",
      props.className,
    )}
  >
    {props.children}
  </div>
));

DocsBody.displayName = "DocsBody";

export const DocsDescription = forwardRef<
  HTMLParagraphElement,
  ComponentProps<"p">
>((props, ref) => {
  if (props.children === undefined) return null;

  return (
    <p
      ref={ref}
      {...props}
      className={cn("text-fd-muted-foreground mb-8 text-lg", props.className)}
    >
      {props.children}
    </p>
  );
});

DocsDescription.displayName = "DocsDescription";

export const DocsTitle = forwardRef<HTMLHeadingElement, ComponentProps<"h1">>(
  (props, ref) => {
    return (
      <h1
        ref={ref}
        {...props}
        className={cn("text-3xl font-semibold", props.className)}
      >
        {props.children}
      </h1>
    );
  },
);

DocsTitle.displayName = "DocsTitle";

export function withArticle(props: ComponentProps<"div">): ReactNode {
  // div, not main: the root layout owns the single <main> landmark.
  return (
    <div {...props} className={cn("container py-12", props.className)}>
      <article className="prose">{props.children}</article>
    </div>
  );
}
