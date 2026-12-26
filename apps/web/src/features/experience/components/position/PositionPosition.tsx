import React from "react";
import { iconMap } from "../../utils/maps";

type IconComponent = React.ComponentType<{
  className?: string;
}>;

interface PositionPositionProps {
  icon?: string | React.ReactNode | IconComponent;
  title: string;
}

export default function PositionPosition({
  icon,
  title,
}: PositionPositionProps) {
  let iconNode: React.ReactNode = null;

  if (typeof icon === "string") {
    const ResolvedIcon = iconMap[icon];
    if (ResolvedIcon) {
      if (typeof ResolvedIcon === "function") {
        iconNode = React.createElement(ResolvedIcon as IconComponent, {
          className: "size-4",
        });
      } else if (React.isValidElement(ResolvedIcon)) {
        iconNode = ResolvedIcon;
      }
    }
  } else if (typeof icon === "function") {
    iconNode = React.createElement(icon as IconComponent, {
      className: "size-4",
    });
  } else if (React.isValidElement(icon)) {
    iconNode = icon;
  } else if (icon) {
    iconNode = icon as React.ReactNode;
  }

  return (
    <div className="flex items-center border-x border-dashed border-edge px-4 py-4">
      <div className="flex items-center gap-3 text-left">
        {iconNode && (
          <span className="flex size-8 shrink-0 items-center justify-center rounded-md border border-edge bg-muted/60 text-link">
            {iconNode}
          </span>
        )}

        <h4 className="flex-1 text-lg font-semibold tracking-tight text-pretty sm:text-xl">
          {title}
        </h4>
      </div>
    </div>
  );
}
