"use client";

import React, { useEffect, useState } from "react";
import { KMonogram, KrysnaWordmark } from "./Brand";

interface PreloaderProps {
  onComplete?: () => void;
}

export function Preloader({ onComplete }: PreloaderProps) {
  const [phase, setPhase] = useState<"enter" | "dock" | "done">("enter");

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) {
      setPhase("done");
      onComplete?.();
      return;
    }

    const t1 = setTimeout(() => setPhase("dock"), 520);
    const t2 = setTimeout(() => {
      setPhase("done");
      onComplete?.();
    }, 1050);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [onComplete]);

  if (phase === "done") return null;

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 z-[100] bg-[#F3F4F1] text-[#0B0F10] flex flex-col items-center justify-center transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        phase === "dock" ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
    >
      <div
        className={`flex flex-col items-center gap-5 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          phase === "dock" ? "scale-75 -translate-y-8" : "scale-100 translate-y-0"
        }`}
      >
        <KMonogram
          tone="light"
          className="h-auto max-w-[60vw]"
          style={{ width: "clamp(7.5rem, 5rem + 6vw, 10.5rem)" }}
        />
        <KrysnaWordmark
          tone="light"
          className="h-auto max-w-[80vw]"
          style={{ width: "clamp(10rem, 6rem + 14vw, 18rem)" }}
        />
      </div>
    </div>
  );
}
