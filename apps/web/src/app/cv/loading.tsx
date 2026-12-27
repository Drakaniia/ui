import Divider from "@/components/layout/Divider";
import Title from "@/components/layout/main/Title";

export default function CvLoading() {
  return (
    <>
      <div data-cv-print-hide="">
        <Divider short={true} />
        <Title as="h1" title="Curriculum Vitae" gridId="grid-cv" />
        <Divider plain={true} />
      </div>

      <div
        data-cv-print-hide=""
        className="sticky top-(--header-height) z-30 flex flex-wrap items-center justify-between gap-3 border-b border-edge bg-background/95 px-4 py-3 backdrop-blur-md sm:px-6"
      >
        <div className="h-4 w-52 animate-pulse rounded bg-muted" />
        <div className="flex items-center gap-2">
          <div className="h-8 w-28 animate-pulse rounded-md bg-muted" />
          <div className="h-8 w-28 animate-pulse rounded-md bg-muted" />
          <div className="h-8 w-20 animate-pulse rounded-md bg-muted" />
        </div>
      </div>

      <div
        aria-busy="true"
        aria-label="Loading Curriculum Vitae"
        className="bg-muted/30 px-3 py-6 sm:px-6 sm:py-10"
      >
        <div className="mx-auto w-full max-w-[850px] space-y-8 border border-edge bg-background px-6 py-8 shadow-sm sm:px-12 sm:py-12">
          <div className="flex flex-col items-center gap-3 border-b border-dashed border-edge pb-6">
            <div className="h-9 w-64 animate-pulse rounded bg-muted" />
            <div className="h-4 w-48 animate-pulse rounded bg-muted" />
            <div className="mt-2 flex flex-wrap justify-center gap-3">
              <div className="h-3.5 w-32 animate-pulse rounded bg-muted" />
              <div className="h-3.5 w-40 animate-pulse rounded bg-muted" />
              <div className="h-3.5 w-24 animate-pulse rounded bg-muted" />
            </div>
          </div>

          {Array.from({ length: 3 }).map((_, idx) => (
            <div key={idx} className="space-y-3">
              <div className="h-5 w-36 animate-pulse rounded bg-muted" />
              <div className="h-4 w-full animate-pulse rounded bg-muted" />
              <div className="h-4 w-5/6 animate-pulse rounded bg-muted" />
              <div className="h-4 w-2/3 animate-pulse rounded bg-muted" />
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
