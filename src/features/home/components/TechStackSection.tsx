import { TECH_STACK, groupByCategory } from "@/features/home/data/tech-stack";
import TechStackLazy from "./TechStackLazy";

const ID = "stack";

export function TechStackSection() {
  const grouped = groupByCategory(TECH_STACK);

  return (
    <section
      id={ID}
      className="mx-auto max-w-5xl border-x border-edge px-0 py-0 relative"
    >
      {/* Layer 1 (absolute background): full-height vertical lines + grey fill */}
      <div
        className="absolute inset-0 flex justify-center pointer-events-none"
        aria-hidden
      >
        <div className="w-full max-w-2xl border-l border-r border-edge bg-[#1a2127]" />
      </div>

      {/* Layer 2 (content): full-width border-b horizontals, centered content */}
      <div className="relative">
        <TechStackLazy grouped={grouped} />
      </div>
    </section>
  );
}
