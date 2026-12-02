"use client";

import React, { useEffect, useRef } from "react";
import { StableFluidEngine } from "@/lib/fluidEngine";

interface FluidCursorProps {
  enabled: boolean;
  isLightSection: boolean;
}

export function FluidCursor({ enabled, isLightSection }: FluidCursorProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<StableFluidEngine | null>(null);
  const enabledRef = useRef(enabled);

  useEffect(() => {
    enabledRef.current = enabled;
    engineRef.current?.setPaused(!enabled);
  }, [enabled]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) return;

    const engine = new StableFluidEngine({ canvas });
    engineRef.current = engine;
    engine.setPaused(!enabledRef.current);
    engine.setLightTone(isLightSection);

    let lastX: number | null = null;
    let lastY: number | null = null;
    let lastMoveTime = performance.now();

    const toUv = (clientX: number, clientY: number) => ({
      u: clientX / Math.max(1, window.innerWidth),
      v: 1 - clientY / Math.max(1, window.innerHeight),
    });

    const handlePointerMove = (e: PointerEvent) => {
      if (!enabledRef.current) return;
      const now = performance.now();
      const dt = (now - lastMoveTime) / 1000;
      lastMoveTime = now;

      const { u, v } = toUv(e.clientX, e.clientY);
      if (lastX !== null && lastY !== null) {
        engine.addStroke(lastX, lastY, u, v, dt);
      } else {
        engine.addStroke(u, v, u + 0.001, v + 0.001, 0.016);
      }
      lastX = u;
      lastY = v;
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (!enabledRef.current) return;
      const { u, v } = toUv(e.clientX, e.clientY);
      engine.addSplash(u, v);
      lastX = u;
      lastY = v;
    };

    const handlePointerLeave = () => {
      lastX = null;
      lastY = null;
    };

    const handleResize = () => {
      engine.resize(window.innerWidth, window.innerHeight);
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerdown", handlePointerDown, { passive: true });
    document.addEventListener("mouseleave", handlePointerLeave);
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("mouseleave", handlePointerLeave);
      window.removeEventListener("resize", handleResize);
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  useEffect(() => {
    engineRef.current?.setLightTone(isLightSection);
  }, [isLightSection]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`fixed inset-0 w-full h-full pointer-events-none z-[5] transition-opacity duration-300 ${
        enabled ? "opacity-100" : "opacity-0"
      }`}
    />
  );
}
