"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Lenis from "lenis";
import { Preloader } from "./Preloader";
import { FluidCursor } from "./FluidCursor";
import { CustomCursor } from "./CustomCursor";
import { Header } from "./Header";
import { MenuOverlay } from "./MenuOverlay";
import { HeroSection } from "./HeroSection";
import { MarqueeSection } from "./MarqueeSection";
import { ProjectsSection } from "./ProjectsSection";
import { CapabilitiesSection } from "./CapabilitiesSection";
import { TrackRecordSection } from "./TrackRecordSection";
import { FooterSection } from "./FooterSection";
import { FlashTourBar } from "./FlashTourBar";
import { CapabilityCategory } from "@/data/portfolio";

const FLUID_STORAGE_KEY = "krysna-fluid-enabled";
const TOUR_DURATION_MS = 20000;

export function PortfolioApp() {
  const lenisRef = useRef<Lenis | null>(null);
  const tourRafRef = useRef<number | null>(null);
  const bodyOverflowBeforeLockRef = useRef<string | null>(null);

  const [fluidEnabled, setFluidEnabled] = useState(true);
  const [fluidReady, setFluidReady] = useState(false);
  const [preloaderActive, setPreloaderActive] = useState(true);
  const [portfolioRevealed, setPortfolioRevealed] = useState(false);
  const [isProjectsLight, setIsProjectsLight] = useState(false);
  const [isTrackRecordLight, setIsTrackRecordLight] = useState(false);
  const isLightSection = isProjectsLight || isTrackRecordLight;
  const [isScrolled, setIsScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [projectFilter, setProjectFilter] = useState<"All" | CapabilityCategory>("All");

  const [tourStatus, setTourStatus] = useState<"idle" | "running" | "finished">("idle");
  const [tourProgress, setTourProgress] = useState(0);
  const [tourLabel, setTourLabel] = useState("20-Sec Flash Tour");

  const handleFluidReady = useCallback(() => setFluidReady(true), []);
  const handleRevealStart = useCallback(() => setPortfolioRevealed(true), []);
  const handlePreloaderComplete = useCallback(() => setPreloaderActive(false), []);

  // Restore saved fluid cursor preference & respect prefers-reduced-motion
  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      setFluidEnabled(false);
      return;
    }
    try {
      const saved = window.localStorage.getItem(FLUID_STORAGE_KEY);
      if (saved === "false") setFluidEnabled(false);
    } catch {
      // Ignore storage failures
    }
  }, []);

  // Initialize Lenis smooth scroll
  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Pause scrolling while the preloader, menu overlay, or case-study modal is active.
  useEffect(() => {
    if (menuOpen || modalOpen || preloaderActive) {
      lenisRef.current?.stop();
    } else {
      lenisRef.current?.start();
    }
    if (!modalOpen) {
      if (menuOpen || preloaderActive) {
        if (bodyOverflowBeforeLockRef.current === null) {
          bodyOverflowBeforeLockRef.current = document.body.style.overflow;
        }
        document.body.style.overflow = "hidden";
      } else if (bodyOverflowBeforeLockRef.current !== null) {
        document.body.style.overflow = bodyOverflowBeforeLockRef.current;
        bodyOverflowBeforeLockRef.current = null;
      }
    }
  }, [menuOpen, modalOpen, preloaderActive]);

  useEffect(() => {
    return () => {
      if (bodyOverflowBeforeLockRef.current !== null) {
        document.body.style.overflow = bodyOverflowBeforeLockRef.current;
      }
    };
  }, []);

  // Track top scroll state for header backdrop & quick-contact FAB
  useEffect(() => {
    const onScroll = () => {
      setIsScrolled(window.scrollY > 80);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleToggleFluid = useCallback(() => {
    setFluidEnabled((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(FLUID_STORAGE_KEY, String(next));
      } catch {
        // Ignore storage failures
      }
      return next;
    });
  }, []);

  const stopTour = useCallback(() => {
    if (tourRafRef.current !== null) {
      cancelAnimationFrame(tourRafRef.current);
      tourRafRef.current = null;
    }
    setTourStatus("idle");
    setTourProgress(0);
  }, []);

  const scrollToSection = useCallback(
    (id: string) => {
      stopTour();
      const target = document.getElementById(id);
      if (!target) return;
      if (lenisRef.current) {
        lenisRef.current.scrollTo(target, { duration: 1.1 });
      } else {
        target.scrollIntoView({ behavior: "smooth" });
      }
    },
    [stopTour]
  );

  // Interactive 20-Second Flash Tour (weflash.studio signature guided scroll)
  const startTour = useCallback(() => {
    if (tourRafRef.current !== null) {
      cancelAnimationFrame(tourRafRef.current);
    }

    setMenuOpen(false);
    setTourStatus("running");
    setTourProgress(0);
    window.scrollTo({ top: 0, behavior: "auto" });

    const startTime = performance.now();

    const getTourStageLabel = (p: number) => {
      if (p < 0.16) return "01 · Evidence Thesis";
      if (p < 0.56) return "02 · Case Studies & Receipts";
      if (p < 0.76) return "03 · Four Lenses";
      if (p < 0.92) return "04 · Track Record & Notes";
      return "05 · Closing Brief";
    };

    const cancelOnUserInput = () => {
      stopTour();
    };

    window.addEventListener("wheel", cancelOnUserInput, { once: true, passive: true });
    window.addEventListener("touchstart", cancelOnUserInput, { once: true, passive: true });

    const step = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / TOUR_DURATION_MS);

      // Gentle ease-in-out curve across the entire page height
      const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      const maxY = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);

      window.scrollTo({ top: eased * maxY, behavior: "auto" });
      setTourProgress(t);
      setTourLabel(getTourStageLabel(t));

      if (t < 1) {
        tourRafRef.current = requestAnimationFrame(step);
      } else {
        window.removeEventListener("wheel", cancelOnUserInput);
        window.removeEventListener("touchstart", cancelOnUserInput);
        tourRafRef.current = null;
        setTourStatus("finished");
      }
    };

    tourRafRef.current = requestAnimationFrame(step);
  }, [stopTour]);

  useEffect(() => {
    return () => {
      if (tourRafRef.current !== null) {
        cancelAnimationFrame(tourRafRef.current);
      }
    };
  }, []);

  return (
    <div className="relative min-h-screen bg-[#0B0F10] text-[#F3F4F1]">
      {preloaderActive && (
        <Preloader
          webglReady={fluidReady}
          onRevealStart={handleRevealStart}
          onComplete={handlePreloaderComplete}
        />
      )}

      {/* Background WebGL 2 Stable Fluids Cursor (z-[5] above section backgrounds, below z-10 content) */}
      <FluidCursor enabled={fluidEnabled} onReady={handleFluidReady} />

      {/* Unified Foreground Custom DOM Cursor (z-[90]) */}
      <CustomCursor enabled={fluidEnabled} isLightSection={isLightSection} />

      <Header
        isLightSection={isLightSection}
        isScrolled={isScrolled}
        menuOpen={menuOpen}
        onToggleMenu={() => setMenuOpen((o) => !o)}
        fluidEnabled={fluidEnabled}
        onToggleFluid={handleToggleFluid}
        onNavigateSection={scrollToSection}
      />

      <MenuOverlay
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        onNavigateSection={scrollToSection}
        fluidEnabled={fluidEnabled}
        onToggleFluid={handleToggleFluid}
      />

      <main className={`portfolio-main-reveal${portfolioRevealed ? " is-revealed" : ""}`}>
        <HeroSection
          onSeeReceipts={() => scrollToSection("projects")}
          onStartTour={startTour}
        />

        <MarqueeSection onExploreCapabilities={() => scrollToSection("capabilities")} />

        <ProjectsSection
          activeFilter={projectFilter}
          onFilterChange={setProjectFilter}
          onSectionLightChange={setIsProjectsLight}
          onModalOpenChange={setModalOpen}
        />

        <CapabilitiesSection
          onSelectCategory={(category) => {
            setProjectFilter(category === "AI & Prompting" ? "All" : category);
            scrollToSection("projects");
          }}
        />

        <TrackRecordSection onSectionLightChange={setIsTrackRecordLight} />
      </main>

      <FooterSection onNavigateSection={scrollToSection} />

      <FlashTourBar
        status={tourStatus}
        progress={tourProgress}
        currentLabel={tourLabel}
        onStop={stopTour}
        onRestart={startTour}
        onDismiss={() => setTourStatus("idle")}
      />
    </div>
  );
}
