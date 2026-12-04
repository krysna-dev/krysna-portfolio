"use client";

import React, { useEffect, useRef, useState } from "react";
import { KMonogram, KrysnaWordmark } from "./Brand";

interface PreloaderProps {
  webglReady: boolean;
  onRevealStart?: () => void;
  onComplete?: () => void;
}

interface LoadingTask {
  label: string;
  promise: Promise<void>;
}

const MINIMUM_DISPLAY_MS = 500;
const COMPLETION_HOLD_MS = 150;
const REVEAL_DURATION_MS = 900;
const REDUCED_REVEAL_DURATION_MS = 180;

export function Preloader({ webglReady, onRevealStart, onComplete }: PreloaderProps) {
  const [phase, setPhase] = useState<"loading" | "exit" | "done">("loading");
  const counterRef = useRef<HTMLSpanElement | null>(null);
  const progressBarRef = useRef<HTMLSpanElement | null>(null);
  const progressFillRef = useRef<HTMLDivElement | null>(null);
  const webglReadyRef = useRef(webglReady);
  const onRevealStartRef = useRef(onRevealStart);
  const onCompleteRef = useRef(onComplete);

  webglReadyRef.current = webglReady;
  onRevealStartRef.current = onRevealStart;
  onCompleteRef.current = onComplete;

  useEffect(() => {
    let active = true;
    let animationFrameId: number | null = null;
    let holdTimerId: number | null = null;
    let exitTimerId: number | null = null;
    let lastFrameTime: number | null = null;
    let currentProgress = 0;
    let targetProgress = 0;
    let completedTasks = 0;
    let webglTaskCompleted = false;
    let allAssetsReady = false;
    let revealStarted = false;
    let lastWholeProgress = -1;
    const cleanupListeners: Array<() => void> = [];
    const startedAt = performance.now();
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const tasks: LoadingTask[] = [];

    const addTask = (label: string, promise: Promise<void>) => {
      tasks.push({ label, promise });
    };

    const pageLoad = new Promise<void>((resolve) => {
      if (document.readyState === "complete") {
        resolve();
        return;
      }

      const handleLoad = () => resolve();
      window.addEventListener("load", handleLoad, { once: true });
      cleanupListeners.push(() => window.removeEventListener("load", handleLoad));
    });
    addTask("page resources", pageLoad);

    addTask(
      "web fonts",
      document.fonts ? document.fonts.ready.then(() => undefined) : Promise.resolve()
    );

    const criticalImages = Array.from(document.images).filter((image) => {
      if (!image.hasAttribute("src") && !image.hasAttribute("srcset")) return false;
      if (image.loading !== "lazy") return true;
      const rect = image.getBoundingClientRect();
      return rect.top < window.innerHeight && rect.bottom > 0;
    });

    for (const image of criticalImages) {
      const imageTask = new Promise<void>((resolve) => {
        let settled = false;

        const removeListeners = () => {
          image.removeEventListener("load", handleLoad);
          image.removeEventListener("error", handleError);
        };
        const settle = () => {
          if (settled) return;
          settled = true;
          removeListeners();
          resolve();
        };
        const handleError = () => {
          console.error("A critical portfolio image failed to load:", image.currentSrc || image.src);
          settle();
        };
        const handleLoad = () => {
          if (image.naturalWidth === 0) {
            handleError();
            return;
          }
          if (typeof image.decode !== "function") {
            settle();
            return;
          }
          void image.decode().then(settle, (error: unknown) => {
            console.error(
              "A critical portfolio image failed to decode:",
              image.currentSrc || image.src,
              error
            );
            settle();
          });
        };

        if (image.complete) {
          if (image.naturalWidth === 0) handleError();
          else handleLoad();
          return;
        }

        image.addEventListener("load", handleLoad, { once: true });
        image.addEventListener("error", handleError, { once: true });
        cleanupListeners.push(removeListeners);
        if (image.complete) handleLoad();
      });

      addTask(`image ${image.currentSrc || image.src}`, imageTask);
    }

    const criticalVideos = Array.from(document.querySelectorAll("video")).filter((video) => {
      const hasSource = Boolean(
        video.currentSrc || video.getAttribute("src") || video.querySelector("source[src]")
      );
      if (!hasSource || video.preload === "none") return false;
      if (video.autoplay || video.preload === "auto") return true;
      const rect = video.getBoundingClientRect();
      return rect.top < window.innerHeight && rect.bottom > 0;
    });

    for (const video of criticalVideos) {
      const videoTask = new Promise<void>((resolve) => {
        let settled = false;
        const needsFrame = video.autoplay || video.preload === "auto";
        const readyState = needsFrame
          ? HTMLMediaElement.HAVE_CURRENT_DATA
          : HTMLMediaElement.HAVE_METADATA;
        const readyEvent = needsFrame ? "loadeddata" : "loadedmetadata";
        const removeListeners = () => {
          video.removeEventListener(readyEvent, handleReady);
          video.removeEventListener("error", handleError);
        };
        const settle = () => {
          if (settled) return;
          settled = true;
          removeListeners();
          resolve();
        };
        const handleReady = () => settle();
        const handleError = () => {
          console.error("A critical portfolio video failed to load:", video.currentSrc || video.src);
          settle();
        };

        if (video.readyState >= readyState) {
          settle();
          return;
        }

        video.addEventListener(readyEvent, handleReady, { once: true });
        video.addEventListener("error", handleError, { once: true });
        cleanupListeners.push(removeListeners);
        if (video.readyState >= readyState) handleReady();
      });

      addTask(`video ${video.currentSrc || video.src}`, videoTask);
    }

    const totalTasks = tasks.length + 1;
    const settleTask = () => {
      if (!active) return;
      completedTasks += 1;
      targetProgress = Math.min(100, (completedTasks / totalTasks) * 100);
      allAssetsReady = completedTasks >= totalTasks;
    };

    for (const task of tasks) {
      void task.promise.then(
        settleTask,
        (error: unknown) => {
          console.error(`Could not confirm ${task.label} readiness; continuing the reveal.`, error);
          settleTask();
        }
      );
    }

    const updateProgress = (value: number) => {
      const clampedProgress = Math.max(0, Math.min(100, value));
      const wholeProgress = Math.floor(clampedProgress);

      if (wholeProgress !== lastWholeProgress) {
        if (counterRef.current) {
          counterRef.current.textContent = String(wholeProgress).padStart(3, "0");
        }
        progressBarRef.current?.setAttribute("aria-valuenow", String(wholeProgress));
        lastWholeProgress = wholeProgress;
      }
      if (progressFillRef.current) {
        progressFillRef.current.style.transform = `scaleX(${clampedProgress / 100})`;
      }
    };

    const beginExit = () => {
      if (!active || revealStarted) return;
      revealStarted = true;
      onRevealStartRef.current?.();
      setPhase("exit");

      exitTimerId = window.setTimeout(
        () => {
          if (!active) return;
          setPhase("done");
          onCompleteRef.current?.();
        },
        prefersReducedMotion ? REDUCED_REVEAL_DURATION_MS : REVEAL_DURATION_MS
      );
    };

    const animateProgress = (time: number) => {
      if (!active) return;

      if (webglReadyRef.current && !webglTaskCompleted) {
        webglTaskCompleted = true;
        settleTask();
      }

      const delta = lastFrameTime === null ? 16.67 : Math.min(64, Math.max(1, time - lastFrameTime));
      lastFrameTime = time;
      const lerp = 1 - Math.exp(-delta / 110);
      currentProgress += (targetProgress - currentProgress) * lerp;

      if (allAssetsReady && 100 - currentProgress <= 0.4) {
        currentProgress = 100;
      }
      updateProgress(currentProgress);

      if (allAssetsReady && currentProgress === 100) {
        const minimumWait = Math.max(0, MINIMUM_DISPLAY_MS - (time - startedAt));
        holdTimerId = window.setTimeout(
          beginExit,
          minimumWait + COMPLETION_HOLD_MS
        );
        animationFrameId = null;
        return;
      }

      animationFrameId = window.requestAnimationFrame(animateProgress);
    };

    animationFrameId = window.requestAnimationFrame(animateProgress);

    return () => {
      active = false;
      if (animationFrameId !== null) window.cancelAnimationFrame(animationFrameId);
      if (holdTimerId !== null) window.clearTimeout(holdTimerId);
      if (exitTimerId !== null) window.clearTimeout(exitTimerId);
      for (const cleanup of cleanupListeners) cleanup();
    };
  }, []);

  if (phase === "done") return null;

  return (
    <div
      className={`portfolio-preloader fixed inset-0 z-[100] overflow-hidden bg-charcoal text-offwhite ${
        phase === "exit" ? "is-exiting" : ""
      }`}
    >
      <span role="status" aria-live="polite" className="sr-only">
        Preparing the KRYSNA portfolio
      </span>
      <div
        aria-hidden="true"
        className="absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-emerald-brand/10 blur-[100px]"
      />

      <div className="absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-5">
        <KMonogram
          tone="dark"
          className="h-auto max-w-[60vw]"
          style={{ width: "clamp(7.5rem, 5rem + 6vw, 10.5rem)" }}
        />
        <KrysnaWordmark
          tone="dark"
          className="h-auto max-w-[80vw]"
          style={{ width: "clamp(10rem, 6rem + 14vw, 18rem)" }}
        />
      </div>

      <div
        className="absolute left-1/2 h-[2px] -translate-x-1/2 bg-offwhite/15"
        style={{
          top: "calc(50% + clamp(6.5rem, 10vw, 8.75rem))",
          width: "clamp(10rem, 6rem + 14vw, 18rem)",
          maxWidth: "80vw",
        }}
      >
        <div
          ref={progressFillRef}
          aria-hidden="true"
          className="h-full origin-left bg-emerald-brand"
          style={{ transform: "scaleX(0)" }}
        />
      </div>

      <div
        className="absolute font-mono text-[10px] uppercase tracking-[0.18em] text-offwhite/55"
        style={{
          left: "clamp(1.5rem, 4vw, 3rem)",
          bottom: "clamp(1.5rem, 4vw, 3rem)",
        }}
      >
        DATA · QA · AI · DESIGN
      </div>

      <div
        className="absolute font-mono text-4xl leading-none tabular-nums text-offwhite sm:text-6xl"
        style={{
          right: "clamp(1.5rem, 4vw, 3rem)",
          bottom: "clamp(1.5rem, 4vw, 3rem)",
        }}
      >
        <span
          ref={counterRef}
          role="progressbar"
          aria-label="Portfolio loading progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={0}
        >
          000
        </span>
      </div>
    </div>
  );
}
