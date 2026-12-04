"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, ExternalLink, X } from "lucide-react";
import { CapabilityCategory, PROJECTS, ProjectItem, SITE_CONFIG } from "@/data/portfolio";
import { ProjectVisualPlaceholder } from "./ProjectVisualPlaceholder";
import { RevealText } from "./RevealText";

interface ProjectsSectionProps {
  activeFilter: "All" | CapabilityCategory;
  onFilterChange: (cat: "All" | CapabilityCategory) => void;
  onSectionLightChange?: (isLight: boolean) => void;
  /** Called when the case-study modal opens/closes so the page can pause smooth scroll. */
  onModalOpenChange?: (open: boolean) => void;
}

// Scroll distance (in viewport-heights) the horizontal track holds at translateX(0) before panning
const HOLD_VH = 25;

const FILTERS: ("All" | CapabilityCategory)[] = ["All", "Data & BI", "QA & Testing", "UI & Web"];

export function ProjectsSection({
  activeFilter,
  onFilterChange,
  onSectionLightChange,
  onModalOpenChange,
}: ProjectsSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const modalScrollRef = useRef<HTMLDivElement | null>(null);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [translateX, setTranslateX] = useState(0);
  const [maxScrollX, setMaxScrollX] = useState(0);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [showScrollProgress, setShowScrollProgress] = useState(false);

  const filteredProjects = useMemo(() => {
    if (activeFilter === "All") return PROJECTS;
    return PROJECTS.filter((p) => p.category === activeFilter);
  }, [activeFilter]);

  // Monitor whether this light (#F3F4F1) section covers the viewport center + drive horizontal sticky track
  useEffect(() => {
    const updateMetrics = () => {
      const section = sectionRef.current;
      const track = trackRef.current;
      if (!section) return;

      const rect = section.getBoundingClientRect();
      const vpMid = window.innerHeight * 0.45;
      const isCurrentlyLight = rect.top <= vpMid && rect.bottom >= vpMid;
      onSectionLightChange?.(isCurrentlyLight);
      setShowScrollProgress(rect.top < window.innerHeight && rect.bottom > 0);

      const sectionScrollDistance = Math.max(1, section.offsetHeight - window.innerHeight);
      const sectionProgress = Math.min(1, Math.max(0, -rect.top / sectionScrollDistance));

      if (window.innerWidth >= 1024 && track) {
        // Distance needed so the last card's right edge lands exactly on the right page margin (48px,
        // mirroring the left margin) — measured from the card itself, so it holds across browsers.
        const lastCard = track.lastElementChild as HTMLElement | null;
        const contentEnd = lastCard ? lastCard.offsetLeft + lastCard.offsetWidth : track.scrollWidth;
        const overflow = Math.max(0, contentEnd + 48 - window.innerWidth);
        setMaxScrollX(overflow);

        // Initial hold: the track stays at translateX(0) for HOLD_VH of scroll so card 1 can be read.
        const hold = window.innerHeight * (HOLD_VH / 100);
        const scrollableDist = Math.max(1, section.offsetHeight - window.innerHeight);
        const travelDist = Math.max(1, scrollableDist - hold);
        const rawProgress = Math.min(1, Math.max(0, (-rect.top - hold) / travelDist));
        setTranslateX(-rawProgress * overflow);
        setScrollProgress(overflow > 0 ? rawProgress : sectionProgress);
      } else {
        setMaxScrollX(0);
        setTranslateX(0);
        setScrollProgress(sectionProgress);
      }
    };

    updateMetrics();
    window.addEventListener("scroll", updateMetrics, { passive: true });
    window.addEventListener("resize", updateMetrics);

    // Recalculate whenever the track's layout changes (fonts, filter change, wrapping, images)
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(updateMetrics) : null;
    if (trackRef.current) ro?.observe(trackRef.current);
    if (sectionRef.current) ro?.observe(sectionRef.current);
    let cancelled = false;
    document.fonts?.ready.then(() => {
      if (!cancelled) updateMetrics();
    });

    return () => {
      cancelled = true;
      ro?.disconnect();
      window.removeEventListener("scroll", updateMetrics);
      window.removeEventListener("resize", updateMetrics);
    };
  }, [filteredProjects.length, onSectionLightChange]);

  // Case-study modal: lock background scroll, pause smooth scroll, Esc to close, restore scroll on close
  useEffect(() => {
    if (!selectedProject) return;

    const scrollY = window.scrollY;
    const html = document.documentElement;
    const body = document.body;
    const prev = {
      htmlOverflow: html.style.overflow,
      bodyOverflow: body.style.overflow,
      bodyPaddingRight: body.style.paddingRight,
    };
    // Compensate for the vanishing scrollbar so the page does not shift sideways
    const scrollbarWidth = window.innerWidth - html.clientWidth;
    html.style.overflow = "hidden";
    body.style.overflow = "hidden";
    if (scrollbarWidth > 0) body.style.paddingRight = `${scrollbarWidth}px`;
    onModalOpenChange?.(true);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedProject(null);
    };
    window.addEventListener("keydown", onKey);

    // Focus the scroll container so arrows / PageUp / PageDown / Space scroll it
    const focusTimer = window.setTimeout(() => modalScrollRef.current?.focus({ preventScroll: true }), 0);

    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener("keydown", onKey);
      html.style.overflow = prev.htmlOverflow;
      body.style.overflow = prev.bodyOverflow;
      body.style.paddingRight = prev.bodyPaddingRight;
      onModalOpenChange?.(false);
      window.scrollTo(0, scrollY); // exact previous position
    };
  }, [selectedProject, onModalOpenChange]);

  const nudgeScroll = (dir: -1 | 1) => {
    window.scrollBy({
      top: dir * Math.max(360, window.innerHeight * 0.45),
      behavior: "smooth",
    });
  };

  // Compute tall scroll container height on desktop proportional to number of cards
  const desktopHeightStyle =
    filteredProjects.length > 2 ? `${100 + HOLD_VH + filteredProjects.length * 42}vh` : "auto";

  return (
    <>
      {showScrollProgress && (
        <div
          role="progressbar"
          aria-label="Projects scroll progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(scrollProgress * 100)}
          className="fixed inset-x-0 top-0 z-30 h-1.5 bg-[#0B0F10]/20 pointer-events-none"
        >
          <div
            className="h-full origin-left bg-[#0D9468] transition-transform duration-100 ease-out"
            style={{ transform: `scaleX(${scrollProgress})` }}
          />
        </div>
      )}
      <section
        id="projects"
        ref={sectionRef}
        data-tone="light"
        className="relative text-[#0B0F10] lg:min-h-[var(--desktop-h)]"
        style={{ "--desktop-h": desktopHeightStyle } as React.CSSProperties}
      >
        {/* Light Off-White Curtain Surface at z-[1] so WebGL Fluid Cursor (z-[5]) paints directly over it */}
        <div aria-hidden="true" className="absolute inset-0 bg-[#F3F4F1] z-[1]" />

        {/* Desktop Sticky Horizontal Track + Mobile Responsive Grid (at z-10 above fluid canvas) */}
        <div className="projects-pin relative z-10 lg:sticky lg:top-0 lg:min-h-screen flex flex-col justify-between py-14 sm:py-24 overflow-hidden">
          <div className="max-w-[1440px] w-full mx-auto px-5 sm:px-8 lg:px-12">
            {/* Section Header & Filters */}
            <div className="projects-head flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10 sm:mb-12">
              <div>
                <RevealText
                  as="p"
                  className="font-mono text-xs uppercase tracking-[0.22em] text-[#0D9468] font-semibold mb-3"
                >
                  {SITE_CONFIG.copy.projectsEyebrow}
                </RevealText>
                <RevealText
                  as="h2"
                  className="text-3xl sm:text-5xl lg:text-[3.25rem] font-extrabold leading-[1.05] tracking-tight max-w-2xl"
                >
                  {SITE_CONFIG.copy.projectsHeadline}
                </RevealText>
              </div>

              <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2">
                {FILTERS.map((cat) => {
                  const active = activeFilter === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => onFilterChange(cat)}
                      className={`flash-btn min-h-10 lg:min-h-0 px-3 sm:px-4 py-2 text-xs font-semibold uppercase tracking-wider border transition-colors ${
                        active
                          ? "bg-[#0B0F10] text-[#F3F4F1] border-[#0B0F10]"
                          : "bg-transparent text-[#0B0F10]/75 border-[#0B0F10]/20 hover:border-[#0B0F10]"
                      } outline outline-1 outline-offset-1 outline-[#F3F4F1]`}
                    >
                      <RevealText>{cat}</RevealText>
                    </button>
                  );
                })}

                {maxScrollX > 0 && (
                  <div className="hidden lg:flex items-center gap-1.5 ml-3 pl-3 border-l border-[#0B0F10]/15">
                    <button
                      type="button"
                      onClick={() => nudgeScroll(-1)}
                      aria-label="Scroll previous projects"
                      className="flash-btn w-9 h-9 border border-[#0B0F10]/20 outline outline-1 outline-offset-1 outline-[#F3F4F1] flex items-center justify-center hover:bg-[#0B0F10] hover:text-[#F3F4F1]"
                    >
                      <RevealText>
                        <ArrowLeft className="w-4 h-4" />
                      </RevealText>
                    </button>
                    <button
                      type="button"
                      onClick={() => nudgeScroll(1)}
                      aria-label="Scroll next projects"
                      className="flash-btn w-9 h-9 border border-[#0B0F10]/20 outline outline-1 outline-offset-1 outline-[#F3F4F1] flex items-center justify-center hover:bg-[#0B0F10] hover:text-[#F3F4F1]"
                    >
                      <RevealText>
                        <ArrowRight className="w-4 h-4" />
                      </RevealText>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Horizontal Track on Desktop / Grid on Mobile */}
          <div className="w-full overflow-hidden">
            <div
              ref={trackRef}
              className="grid grid-cols-1 md:grid-cols-2 lg:flex lg:flex-nowrap gap-6 px-5 sm:px-8 lg:px-12 transition-transform duration-75 ease-out will-change-transform"
              style={{
                transform: `translate3d(${translateX}px, 0, 0)`,
              }}
            >
              {filteredProjects.map((project) => (
                <article
                  key={project.slug}
                  className="projects-card group relative isolate lg:w-[440px] xl:w-[470px] shrink-0 rounded-2xl border border-[#0B0F10]/10 bg-[#FAFAF8] shadow-[0_14px_38px_-20px_rgba(11,15,16,0.18)] p-5 sm:p-6 flex flex-col justify-between transition-all duration-300 hover:border-[#0B0F10]/30 hover:shadow-[0_22px_48px_-18px_rgba(11,15,16,0.24)] hover:-translate-y-1"
                >
                  <div>
                    {/* Top Index + Tilted Stamp (weflash.studio GEFLASHT motif) */}
                    <div className="flex items-center justify-between gap-3 mb-4">
                      <span className="font-mono text-xs font-semibold text-[#0B0F10]/55">
                        <RevealText fluidReveal={false}>
                          {project.index} · {project.category}
                        </RevealText>
                      </span>
                      <span className="inline-block -rotate-2 bg-[#10B981] text-[#0B0F10] font-mono text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 stepped-tag">
                        {project.stamp}
                      </span>
                    </div>

                    {/* Visual Placeholder Cover (cleanly replaceable with real screenshot later) */}
                    <button
                      type="button"
                      onClick={() => setSelectedProject(project)}
                      data-cursor="VIEW"
                      aria-label={`Open case breakdown: ${project.title}`}
                      className="projects-card-img w-full h-44 sm:h-48 rounded-xl overflow-hidden border border-[#0B0F10]/12 mb-5 text-left block group-hover:scale-[1.01] transition-transform duration-300"
                    >
                      <ProjectVisualPlaceholder type={project.visualType} />
                    </button>

                    <h3 className="text-xl sm:text-2xl font-bold leading-snug tracking-tight mb-2">
                      {project.title}
                    </h3>
                    <RevealText
                      as="p"
                      fluidReveal={false}
                      className="projects-card-desc text-sm text-[#0B0F10]/75 leading-relaxed mb-5"
                    >
                      {project.outcome}
                    </RevealText>
                  </div>

                  {/* Bottom Tags & Actions */}
                  <div className="pt-4 border-t border-[#0B0F10]/10 space-y-4">
                    <div className="flex flex-wrap gap-1.5">
                      {project.tags.map((tag) => (
                        <span
                          key={tag}
                          className="font-mono text-[11px] px-2.5 py-1 rounded-full bg-[#0B0F10]/[0.06] text-[#0B0F10]/80"
                        >
                          <RevealText fluidReveal={false}>{tag}</RevealText>
                        </span>
                      ))}
                    </div>

                    <div className="flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => setSelectedProject(project)}
                        className="flash-btn inline-flex min-h-11 lg:min-h-0 items-center gap-1 border border-[#0B0F10]/20 px-3 py-2 text-xs font-bold uppercase tracking-wider text-[#0B0F10] hover:text-[#0D9468] transition-colors"
                      >
                        Case Breakdown
                        <RevealText fluidTextColor="white">
                          <ArrowRight className="w-3.5 h-3.5" />
                        </RevealText>
                      </button>

                      <a
                        href={project.repoUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="flash-btn inline-flex min-h-11 lg:min-h-0 items-center gap-1.5 border border-[#F3F4F1]/45 bg-[#0B0F10] text-[#F3F4F1] hover:bg-[#10B981] hover:text-[#0B0F10] px-3.5 py-2 text-xs font-semibold"
                      >
                        GitHub Repo
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>

          {/* Bottom Scroll Cue on Desktop */}
          <div className="projects-cue hidden lg:flex max-w-[1440px] w-full mx-auto px-12 pt-6 items-center justify-end font-mono text-xs uppercase tracking-widest text-[#0B0F10]/45">
            <RevealText>Scroll to pan case studies →</RevealText>
          </div>
        </div>
      </section>

      {/* Case Study Breakdown Modal */}
      {selectedProject && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selectedProject.title}
          className="fixed inset-0 z-50 bg-[#0B0F10]/75 backdrop-blur-md flex items-center justify-center p-4 sm:p-6"
          onClick={() => setSelectedProject(null)}
        >
          <div
            ref={modalScrollRef}
            tabIndex={-1}
            data-lenis-prevent
            className="w-full max-w-2xl rounded-2xl bg-[#F3F4F1] text-[#0B0F10] border border-[#0B0F10]/15 p-4 sm:p-8 shadow-2xl max-h-[90vh] overflow-y-auto overscroll-contain outline-none"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 mb-6">
              <div>
                <div className="flex items-center gap-2.5 mb-2">
                  <span className="font-mono text-xs uppercase tracking-widest text-[#0D9468] font-bold">
                    Case {selectedProject.index} · {selectedProject.category}
                  </span>
                  <span className="bg-[#10B981] text-[#0B0F10] font-mono text-[10px] font-bold px-2 py-0.5 stepped-tag">
                    {selectedProject.stamp}
                  </span>
                </div>
                <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                  {selectedProject.title}
                </h3>
                <RevealText
                  as="p"
                  fluidTextColor="white"
                  className="text-sm text-[#0B0F10]/65 mt-1"
                >
                  {selectedProject.subtitle}
                </RevealText>
              </div>
              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                aria-label="Close case breakdown"
                className="flash-btn w-11 h-11 sm:w-10 sm:h-10 bg-[#0B0F10] text-[#F3F4F1] flex items-center justify-center shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="h-52 rounded-xl overflow-hidden border border-[#0B0F10]/12 mb-6">
              <ProjectVisualPlaceholder type={selectedProject.visualType} />
            </div>

            {/* Key Metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-3 mb-6">
              {selectedProject.metrics.map((m) => (
                <div key={m.label} className="rounded-xl bg-[#0B0F10]/[0.05] p-3.5">
                  <RevealText
                    as="div"
                    fluidTextColor="white"
                    className="font-mono text-[10px] uppercase tracking-wider text-[#0B0F10]/55"
                  >
                    {m.label}
                  </RevealText>
                  <div className="text-base sm:text-lg font-extrabold mt-1">{m.value}</div>
                </div>
              ))}
            </div>

            <div className="space-y-3 mb-6">
              <RevealText
                as="h4"
                fluidTextColor="white"
                className="font-mono text-xs uppercase tracking-widest text-[#0B0F10]/55"
              >
                What Actually Happened
              </RevealText>
              <ul className="space-y-2.5">
                {selectedProject.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm leading-relaxed">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#10B981] mt-2 shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-5 border-t border-[#0B0F10]/12">
              <div className="flex flex-wrap gap-1.5">
                {selectedProject.tags.map((t) => (
                  <span
                    key={t}
                    className="font-mono text-[11px] px-2.5 py-1 rounded-full bg-[#0B0F10]/10"
                  >
                    {t}
                  </span>
                ))}
              </div>
              <a
                href={selectedProject.repoUrl}
                target="_blank"
                rel="noreferrer"
                className="flash-btn inline-flex items-center gap-2 bg-[#0B0F10] text-[#F3F4F1] hover:bg-[#10B981] hover:text-[#0B0F10] px-5 py-2.5 text-sm font-bold"
              >
                Inspect Repository
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
