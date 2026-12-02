"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, ExternalLink, X } from "lucide-react";
import { CapabilityCategory, PROJECTS, ProjectItem, SITE_CONFIG } from "@/data/portfolio";
import { ProjectVisualPlaceholder } from "./ProjectVisualPlaceholder";

interface ProjectsSectionProps {
  activeFilter: "All" | CapabilityCategory;
  onFilterChange: (cat: "All" | CapabilityCategory) => void;
  onSectionLightChange?: (isLight: boolean) => void;
}

const FILTERS: ("All" | CapabilityCategory)[] = ["All", "Data & BI", "Manual QA", "UI & Web"];

export function ProjectsSection({
  activeFilter,
  onFilterChange,
  onSectionLightChange,
}: ProjectsSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [translateX, setTranslateX] = useState(0);
  const [maxScrollX, setMaxScrollX] = useState(0);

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

      if (window.innerWidth >= 1024 && track) {
        const overflow = Math.max(0, track.scrollWidth - window.innerWidth + 96);
        setMaxScrollX(overflow);

        const scrollableDist = Math.max(1, section.offsetHeight - window.innerHeight);
        const rawProgress = Math.min(1, Math.max(0, -rect.top / scrollableDist));
        setTranslateX(-rawProgress * overflow);
      } else {
        setMaxScrollX(0);
        setTranslateX(0);
      }
    };

    updateMetrics();
    window.addEventListener("scroll", updateMetrics, { passive: true });
    window.addEventListener("resize", updateMetrics);
    return () => {
      window.removeEventListener("scroll", updateMetrics);
      window.removeEventListener("resize", updateMetrics);
    };
  }, [filteredProjects.length, onSectionLightChange]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedProject(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const nudgeScroll = (dir: -1 | 1) => {
    window.scrollBy({
      top: dir * Math.max(360, window.innerHeight * 0.45),
      behavior: "smooth",
    });
  };

  // Compute tall scroll container height on desktop proportional to number of cards
  const desktopHeightStyle =
    filteredProjects.length > 2 ? `${100 + filteredProjects.length * 42}vh` : "auto";

  return (
    <>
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
        <div className="relative z-10 lg:sticky lg:top-0 lg:min-h-screen flex flex-col justify-between py-20 sm:py-24 overflow-hidden">
          <div className="max-w-[1440px] w-full mx-auto px-5 sm:px-8 lg:px-12">
            {/* Section Header & Filters */}
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10 sm:mb-12">
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#0D9468] font-semibold mb-3">
                  {SITE_CONFIG.copy.projectsEyebrow}
                </p>
                <h2 className="text-3xl sm:text-5xl lg:text-[3.25rem] font-extrabold leading-[1.05] tracking-tight max-w-2xl">
                  {SITE_CONFIG.copy.projectsHeadline}
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {FILTERS.map((cat) => {
                  const active = activeFilter === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => onFilterChange(cat)}
                      className={`flash-btn px-4 py-2 text-xs font-semibold uppercase tracking-wider border transition-colors ${
                        active
                          ? "bg-[#0B0F10] text-[#F3F4F1] border-[#0B0F10]"
                          : "bg-transparent text-[#0B0F10]/75 border-[#0B0F10]/20 hover:border-[#0B0F10]"
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}

                {maxScrollX > 0 && (
                  <div className="hidden lg:flex items-center gap-1.5 ml-3 pl-3 border-l border-[#0B0F10]/15">
                    <button
                      type="button"
                      onClick={() => nudgeScroll(-1)}
                      aria-label="Scroll previous projects"
                      className="flash-btn w-9 h-9 border border-[#0B0F10]/20 flex items-center justify-center hover:bg-[#0B0F10] hover:text-[#F3F4F1]"
                    >
                      <ArrowLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => nudgeScroll(1)}
                      aria-label="Scroll next projects"
                      className="flash-btn w-9 h-9 border border-[#0B0F10]/20 flex items-center justify-center hover:bg-[#0B0F10] hover:text-[#F3F4F1]"
                    >
                      <ArrowRight className="w-4 h-4" />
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
                  data-cursor="VIEW"
                  className="group relative lg:w-[440px] xl:w-[470px] shrink-0 rounded-2xl border border-[#0B0F10]/12 bg-[#F3F4F1]/90 backdrop-blur-sm p-5 sm:p-6 flex flex-col justify-between transition-colors duration-300 hover:border-[#0B0F10]/40"
                >
                  <div>
                    {/* Top Index + Tilted Stamp (weflash.studio GEFLASHT motif) */}
                    <div className="flex items-center justify-between gap-3 mb-4">
                      <span className="font-mono text-xs font-semibold text-[#0B0F10]/55">
                        {project.index} · {project.category}
                      </span>
                      <span className="inline-block -rotate-2 bg-[#10B981] text-[#0B0F10] font-mono text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 stepped-tag">
                        {project.stamp}
                      </span>
                    </div>

                    {/* Visual Placeholder Cover (cleanly replaceable with real screenshot later) */}
                    <button
                      type="button"
                      onClick={() => setSelectedProject(project)}
                      className="w-full h-44 sm:h-48 rounded-xl overflow-hidden border border-[#0B0F10]/12 mb-5 text-left block group-hover:scale-[1.01] transition-transform duration-300"
                    >
                      <ProjectVisualPlaceholder type={project.visualType} />
                    </button>

                    <h3 className="text-xl sm:text-2xl font-bold leading-snug tracking-tight mb-2">
                      {project.title}
                    </h3>
                    <p className="text-sm text-[#0B0F10]/75 leading-relaxed mb-5">
                      {project.outcome}
                    </p>
                  </div>

                  {/* Bottom Tags & Actions */}
                  <div className="pt-4 border-t border-[#0B0F10]/10 space-y-4">
                    <div className="flex flex-wrap gap-1.5">
                      {project.tags.map((tag) => (
                        <span
                          key={tag}
                          className="font-mono text-[11px] px-2.5 py-1 rounded-full bg-[#0B0F10]/[0.06] text-[#0B0F10]/80"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>

                    <div className="flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => setSelectedProject(project)}
                        className="text-xs font-bold uppercase tracking-wider text-[#0B0F10] hover:text-[#0D9468] inline-flex items-center gap-1 transition-colors"
                      >
                        Case Breakdown
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>

                      <a
                        href={project.repoUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="flash-btn inline-flex items-center gap-1.5 bg-[#0B0F10] text-[#F3F4F1] hover:bg-[#10B981] hover:text-[#0B0F10] px-3.5 py-2 text-xs font-semibold"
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
          <div className="hidden lg:flex max-w-[1440px] w-full mx-auto px-12 pt-6 items-center justify-between font-mono text-xs uppercase tracking-widest text-[#0B0F10]/45">
            <span>Showing {filteredProjects.length} of {PROJECTS.length} documented builds</span>
            <span>Scroll to pan case studies →</span>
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
            className="w-full max-w-2xl rounded-2xl bg-[#F3F4F1] text-[#0B0F10] border border-[#0B0F10]/15 p-6 sm:p-8 shadow-2xl max-h-[90vh] overflow-y-auto"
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
                <p className="text-sm text-[#0B0F10]/65 mt-1">{selectedProject.subtitle}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                aria-label="Close case breakdown"
                className="flash-btn w-10 h-10 bg-[#0B0F10] text-[#F3F4F1] flex items-center justify-center shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="h-52 rounded-xl overflow-hidden border border-[#0B0F10]/12 mb-6">
              <ProjectVisualPlaceholder type={selectedProject.visualType} />
            </div>

            {/* Key Metrics */}
            <div className="grid grid-cols-3 gap-3 mb-6">
              {selectedProject.metrics.map((m) => (
                <div key={m.label} className="rounded-xl bg-[#0B0F10]/[0.05] p-3.5">
                  <div className="font-mono text-[10px] uppercase tracking-wider text-[#0B0F10]/55">
                    {m.label}
                  </div>
                  <div className="text-base sm:text-lg font-extrabold mt-1">{m.value}</div>
                </div>
              ))}
            </div>

            <div className="space-y-3 mb-6">
              <h4 className="font-mono text-xs uppercase tracking-widest text-[#0B0F10]/55">
                What Actually Happened
              </h4>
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
