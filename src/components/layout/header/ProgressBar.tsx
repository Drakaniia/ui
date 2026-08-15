"use client";

import { useEffect, useRef } from "react";

const ProgressBar = () => {
  const barRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const bar = barRef.current;
    if (!bar) return;

    let frame = 0;

    const update = () => {
      frame = 0;
      const scrollHeight = document.body.scrollHeight - window.innerHeight;
      const ratio = scrollHeight > 0 ? window.scrollY / scrollHeight : 0;
      bar.style.transform = `scaleX(${Math.min(1, Math.max(0, ratio))})`;
    };

    const onScroll = () => {
      // Coalesce scroll events into one update per frame and write the
      // transform directly — no React state, so scrolling never triggers
      // re-renders or motion work on the main thread.
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <span
      ref={barRef}
      className="bg-muted-foreground absolute bottom-0 left-0 h-px w-full origin-left"
      style={{ transform: "scaleX(0)" }}
    />
  );
};

export default ProgressBar;
