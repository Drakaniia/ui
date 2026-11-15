"use client";

import { Button } from "@drakaniia/ui/button";
import { Toaster } from "@drakaniia/ui/sonner";
import { useTheme } from "next-themes";
import { toast } from "sonner";

export default function SonnerDemo() {
  // Toaster takes `theme` from any theme source; here it is next-themes.
  const { resolvedTheme } = useTheme();
  return (
    <>
      <Toaster theme={resolvedTheme === "dark" ? "dark" : "light"} />
      <Button
        variant="outline"
        onClick={() => toast.success("Component added", { description: "components/ui/button.tsx" })}
      >
        Show toast
      </Button>
    </>
  );
}
