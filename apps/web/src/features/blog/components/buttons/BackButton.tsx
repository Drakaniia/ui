"use client";

import { Button } from "@drakaniia/ui/button";
import { ArrowLeftIcon } from "lucide-react";
import { useRouter } from "next/navigation";

const BackButton = () => {
  const router = useRouter();
  return (
    <Button
      variant="secondary"
      className="h-9 gap-1.5 rounded-lg border border-dashed border-edge px-2 sm:h-10 sm:px-3"
      onClick={() => {
        if (window.history.length > 1) {
          router.back();
        } else {
          router.push("/");
        }
      }}
    >
      <ArrowLeftIcon className="size-4" />
      <span className="max-[360px]:sr-only">Back</span>
    </Button>
  );
};

export default BackButton;
