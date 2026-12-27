"use client";

import Desktop from "@/components/layout/header/Desktop";
import Mobile from "@/components/layout/header/Mobile";
import ProgressBar from "@/components/layout/header/ProgressBar";
import RouteProgressBar from "@/components/layout/header/RouteProgressBar";
import { cn } from "@/lib/utils";
import { usePathname } from "next/navigation";
import { useState, type FC } from "react";

interface Props {
  showProgressBar?: boolean;
}

const Header: FC<Props> = () => {
  const path = usePathname();
  const showProgressBar = path?.startsWith("/blog/post/");

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleMobileMenuChange = (open: boolean) => {
    setMobileMenuOpen(open);
  };

  return (
    <>
      <RouteProgressBar />
      <header
        suppressHydrationWarning
        className={cn(
          "sticky top-0 z-50 w-full max-w-screen overflow-x-clip bg-background/95 backdrop-blur-md",
          mobileMenuOpen && "z-100",
        )}
      >
        <div
          suppressHydrationWarning
          className={cn(
            "screen-line-top screen-line-bottom mx-auto flex h-(--header-height) max-w-5xl items-center gap-2 border-x border-edge px-3 sm:px-6 lg:px-8",
          )}
        >
          <Desktop activePath={path} />
          <Mobile
            currentPath={path}
            isOpen={mobileMenuOpen}
            onOpenChange={handleMobileMenuChange}
          />
        </div>
        {showProgressBar && <ProgressBar />}
      </header>
    </>
  );
};

export default Header;
