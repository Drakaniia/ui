import Logo from "@/components/layout/header/Logo";
import Search from "@/components/layout/header/Search";
import ThemeToggle from "@/components/layout/header/ThemeToggle";
import type { FC } from "react";
import MenuToggle from "./MenuToggle";

interface Props {
  currentPath: string;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

const Mobile: FC<Props> = ({ currentPath, isOpen, onOpenChange }) => {
  return (
    <nav className="flex w-full items-center justify-between md:hidden">
      <div className="flex items-center gap-2">
        <MenuToggle
          currentPath={currentPath}
          isOpen={isOpen}
          onOpenChange={onOpenChange}
        />
        <Logo />
      </div>

      <div className="flex items-center gap-1.5">
        {" "}
        <Search enableHotkeys={false} />
        {/* Mobile: skip the polygon view-transition and just swap the icon. */}
        <ThemeToggle polygonEffect={false} />
      </div>
    </nav>
  );
};

export default Mobile;
