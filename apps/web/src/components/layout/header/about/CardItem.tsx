import { NavigationMenuLink } from "@drakaniia/ui/navigation-menu";
import Link from "next/link";
import type { FC } from "react";

interface Props {
  href: string;
  title: string;
  description: string;
  icon: React.ComponentType<{
    className?: string;
    style?: React.CSSProperties;
  }>;
  external?: boolean;
}

const CardItem: FC<Props> = ({
  href,
  title,
  description,
  icon: Icon,
  external,
}) => {
  return (
    <NavigationMenuLink asChild>
      <Link
        className="group flex flex-col justify-center rounded-md transition-colors hover:bg-accent focus-visible:bg-accent"
        href={href}
        aria-label={`${title} - ${description}`}
        {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      >
        <div className="flex flex-col gap-1 px-2 py-1.5">
          <div className="inline-flex items-center gap-1">
            <Icon
              className="text-muted-foreground group-hover:text-link size-4 transition-colors duration-200"
              aria-hidden="true"
            />
            <span className="text-foreground group-hover:text-accent-foreground text-sm font-medium">
              {title}
            </span>
          </div>
          <p className="text-muted-foreground text-sm">{description}</p>
        </div>
      </Link>
    </NavigationMenuLink>
  );
};

export default CardItem;
