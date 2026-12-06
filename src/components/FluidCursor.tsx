"use client";

import React, { useEffect, useRef } from "react";
import { StableFluidEngine } from "@/lib/fluidEngine";
import { RevealMaskController } from "@/lib/revealMask";

interface FluidCursorProps {
  enabled: boolean;
  onReady?: () => void;
}

export function FluidCursor({ enabled, onReady }: FluidCursorProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<StableFluidEngine | null>(null);
  const maskCtrlRef = useRef<RevealMaskController | null>(null);
  const enabledRef = useRef(enabled);
  const onReadyRef = useRef(onReady);

  onReadyRef.current = onReady;
  useEffect(() => {
    enabledRef.current = enabled;
    engineRef.current?.setPaused(!enabled);
    if (!enabled) {
      document.documentElement.classList.remove("fluid-reveal-active");
    }
  }, [enabled]);

  useEffect(() => {
    let readyReported = false;
    let readyFrameId: number | null = null;
    const reportReady = () => {
      if (readyReported) return;
      readyReported = true;
      onReadyRef.current?.();
    };

    const canvas = canvasRef.current;
    if (!canvas) {
      reportReady();
      return;
    }

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) {
      reportReady();
      return;
    }

    let maskCtrl: RevealMaskController | null = null;
    let engine: StableFluidEngine | null = null;
    try {
      maskCtrl = new RevealMaskController();
      engine = new StableFluidEngine({
        canvas,
        onFrameRendered: (active, webglCanvas) => {
          maskCtrl?.updateFromFluid(active, webglCanvas);
        },
      });
      engine.setPaused(!enabledRef.current);
    } catch (error) {
      engine?.dispose();
      maskCtrl?.dispose();
      console.error("The WebGL cursor could not initialize; continuing without it.", error);
      reportReady();
      return;
    }

    if (!maskCtrl || !engine) {
      reportReady();
      return;
    }

    engineRef.current = engine;
    maskCtrlRef.current = maskCtrl;

    const updateLightSurfaceBounds = () => {
      let lightSurfaceRect: DOMRect | null = null;
      const lightSections = document.querySelectorAll<HTMLElement>('[data-tone="light"]');
      for (const section of lightSections) {
        const rect = section.getBoundingClientRect();
        if (rect.top < window.innerHeight && rect.bottom > 0) {
          lightSurfaceRect = rect;
          break;
        }
      }
      engine.setLightSurfaceBounds(lightSurfaceRect);
    };
    updateLightSurfaceBounds();

    const handlePointerMove = (e: PointerEvent) => {
      if (!enabledRef.current || e.pointerType === "touch") return;
      engine.addPointerMove(e.clientX, e.clientY);
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (!enabledRef.current) return;
      engine.addClickDot(e.clientX, e.clientY);
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (!enabledRef.current) return;
      const touch = e.touches[0];
      if (touch) engine.addPointerMove(touch.clientX, touch.clientY);
    };

    const handlePointerEnd = (e: PointerEvent) => {
      if (e.pointerType === "touch") engine.liftPointer();
    };

    const handlePointerLeave = () => {
      engine.liftPointer();
    };

    const handleResize = () => {
      engine.resize(window.innerWidth, window.innerHeight);
      updateLightSurfaceBounds();
      maskCtrl.updateViewportSize();
      maskCtrl.syncRects();
    };

    const handleScroll = () => {
      updateLightSurfaceBounds();
      maskCtrl.syncRects();
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerdown", handlePointerDown, { passive: true });
    window.addEventListener("pointerup", handlePointerEnd, { passive: true });
    window.addEventListener("pointercancel", handlePointerEnd, { passive: true });
    window.addEventListener("touchmove", handleTouchMove, { passive: true });
    document.addEventListener("mouseleave", handlePointerLeave);
    window.addEventListener("blur", handlePointerLeave);
    window.addEventListener("resize", handleResize, { passive: true });
    window.addEventListener("scroll", handleScroll, { passive: true });
    readyFrameId = window.requestAnimationFrame(reportReady);

    return () => {
      if (readyFrameId !== null) window.cancelAnimationFrame(readyFrameId);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("pointerup", handlePointerEnd);
      window.removeEventListener("pointercancel", handlePointerEnd);
      window.removeEventListener("touchmove", handleTouchMove);
      document.removeEventListener("mouseleave", handlePointerLeave);
      window.removeEventListener("blur", handlePointerLeave);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("scroll", handleScroll);
      engine.dispose();
      maskCtrl.dispose();
      engineRef.current = null;
      maskCtrlRef.current = null;
    };
  }, []);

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
