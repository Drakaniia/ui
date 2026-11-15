"use client";

import dynamic from "next/dynamic";

import { LazyRender } from "@/components/common/LazyRender";

const StackContent = dynamic(() => import("./TechStackContent"), {
  ssr: false,
  loading: () => <StackSkeleton />,
});

function StackSkeleton() {
  return (
    <div aria-hidden className="flex flex-col gap-4 py-4">
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className="h-7 w-full animate-pulse rounded-full bg-muted/40"
        />
      ))}
    </div>
  );
}

type GroupedStack = Record<
  string,
  { key: string; title: string; href: string; iconSlug: string }[]
>;

export default function TechStackLazy({ grouped }: { grouped: GroupedStack }) {
  return (
    <LazyRender placeholder={<StackSkeleton />}>
      <StackContent grouped={grouped} />
    </LazyRender>
  );
}
