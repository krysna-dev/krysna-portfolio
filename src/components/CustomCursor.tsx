"use client";

import React, { useEffect, useRef, useState } from "react";

interface CustomCursorProps {
  enabled: boolean;
  isLightSection: boolean;
}

type CursorMode = "default" | "link" | "label" | "text";

export function CustomCursor({ enabled, isLightSection }: CustomCursorProps) {
  const dotRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);
  const [mode, setMode] = useState<CursorMode>("default");
  const [label, setLabel] = useState("");
  const [isPressed, setIsPressed] = useState(false);

  useEffect(() => {
    const isFinePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!enabled || !isFinePointer || prefersReducedMotion) {
      document.documentElement.classList.remove("has-custom-cursor");
      setVisible(false);
      return;
    }

    document.documentElement.classList.add("has-custom-cursor");

    const target = { x: -100, y: -100 };
    // Last known pointer position — used to re-evaluate the hovered element when content
    // moves under a stationary pointer (scroll / wheel / smooth-scroll ticks).
    const last = { x: -1, y: -1, has: false };
    let reevalRaf = 0;
    const ring = { x: -100, y: -100 };
    let rafId = 0;
    let lastTime = performance.now();

    const updateCursorTargetState = (el: EventTarget | null) => {
      if (!(el instanceof Element)) {
        setMode("default");
        setLabel("");
        return;
      }

      const labeledEl = el.closest("[data-cursor]");
      if (labeledEl) {
        const text = labeledEl.getAttribute("data-cursor") || "";
        if (text) {
          setMode("label");
          setLabel(text);
          return;
        }
      }

      if (el.closest("input, textarea, select, [contenteditable='true']")) {
        setMode("text");
        setLabel("");
        return;
      }

      if (el.closest("a, button, summary, [role='button']")) {
        setMode("link");
        setLabel("");
        return;
      }

      setMode("default");
      setLabel("");
    };

    const resetCursorState = () => {
      setMode("default");
      setLabel("");
    };

    // Re-evaluate what is under the pointer without a pointer event (rAF-throttled).
    const reevaluateUnderPointer = () => {
      reevalRaf = 0;
      if (!last.has) return;
      const el = document.elementFromPoint(last.x, last.y);
      updateCursorTargetState(el);
    };
    const scheduleReevaluate = () => {
      if (reevalRaf || !last.has) return;
      reevalRaf = requestAnimationFrame(reevaluateUnderPointer);
    };

    const onPointerMove = (e: PointerEvent) => {
      target.x = e.clientX;
      target.y = e.clientY;
      last.x = e.clientX;
      last.y = e.clientY;
      last.has = true;
      setVisible(true);
      updateCursorTargetState(e.target);

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${target.x}px, ${target.y}px, 0) translate(-50%, -50%)`;
      }
    };

    const onPointerDown = () => setIsPressed(true);
    const onPointerUp = () => setIsPressed(false);
    const onMouseLeave = () => {
      last.has = false;
      setVisible(false);
      resetCursorState();
    };
    // Fires when the pointer leaves any element; relatedTarget === null means it left the window.
    const onPointerOut = (e: PointerEvent) => {
      if (e.relatedTarget === null) onMouseLeave();
    };

    const animate = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const lerp = 1 - Math.exp(-dt * 16);
      ring.x += (target.x - ring.x) * lerp;
      ring.y += (target.y - ring.y) * lerp;

      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ring.x}px, ${ring.y}px, 0) translate(-50%, -50%)`;
      }

      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });
    document.addEventListener("mouseleave", onMouseLeave);
    window.addEventListener("pointerout", onPointerOut, { passive: true });
    window.addEventListener("blur", onMouseLeave);
    // Scroll (native + Lenis, which scrolls the window), wheel, and layout transforms
    window.addEventListener("scroll", scheduleReevaluate, { passive: true });
    window.addEventListener("wheel", scheduleReevaluate, { passive: true });
    window.addEventListener("resize", scheduleReevaluate, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      cancelAnimationFrame(reevalRaf);
      document.documentElement.classList.remove("has-custom-cursor");
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      document.removeEventListener("mouseleave", onMouseLeave);
      window.removeEventListener("pointerout", onPointerOut);
      window.removeEventListener("blur", onMouseLeave);
      window.removeEventListener("scroll", scheduleReevaluate);
      window.removeEventListener("wheel", scheduleReevaluate);
      window.removeEventListener("resize", scheduleReevaluate);
    };
  }, [enabled]);

  if (!enabled) return null;

  const baseTone = isLightSection ? "border-[#0B0F10] text-[#0B0F10]" : "border-[#F3F4F1] text-[#F3F4F1]";
  const dotBg = isLightSection ? "bg-[#0B0F10]" : "bg-[#10B981]";

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 pointer-events-none z-[90] transition-opacity duration-200 ${
        visible ? "opacity-100" : "opacity-0"
      }`}
    >
      {/* Trailing Ring / Stepped Label Tag */}
      <div
        ref={ringRef}
        className={`fixed top-0 left-0 flex items-center justify-center transition-[width,height,background-color,border-color,opacity] duration-200 ease-out ${
          mode === "text"
            ? "w-0 h-0 opacity-0"
            : mode === "label"
            ? "w-24 h-9 bg-[#10B981] text-[#0B0F10] border border-[#10B981] stepped-tag shadow-lg"
            : mode === "link"
            ? `w-14 h-14 rounded-full border ${
                isLightSection ? "border-[#0B0F10]/80 bg-[#0B0F10]/5" : "border-[#10B981] bg-[#10B981]/10"
              }`
            : `w-8 h-8 rounded-full border ${baseTone}/45`
        } ${isPressed ? "scale-90" : "scale-100"}`}
      >
        {mode === "label" && (
          <span className="text-[11px] font-bold tracking-[0.12em] uppercase whitespace-nowrap">
            {label}
          </span>
        )}
      </div>

      {/* Snapped Center Dot */}
      <div
        ref={dotRef}
        className={`fixed top-0 left-0 rounded-full transition-[width,height,opacity] duration-150 ${dotBg} ${
          mode === "label" || mode === "text" ? "w-0 h-0 opacity-0" : "w-1.5 h-1.5 opacity-100"
        }`}
      />
    </div>
  );
}
