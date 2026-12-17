"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { ArrowUpRight, Award, ChevronDown, ChevronUp, MapPin, ShieldCheck } from "lucide-react";
import {
  CERTIFICATIONS,
  EXPERIENCES,
  ExperienceItem,
  SITE_CONFIG,
  TESTIMONIALS,
} from "@/data/portfolio";
import { RevealText } from "./RevealText";

type ExpFilter = "all" | ExperienceItem["type"];

interface TrackRecordSectionProps {
  onSectionLightChange?: (isLight: boolean) => void;
}

export function TrackRecordSection({ onSectionLightChange }: TrackRecordSectionProps) {
  const sectionRef = useRef<HTMLDivElement | null>(null);
  const [expFilter, setExpFilter] = useState<ExpFilter>("all");
  const [expandedNotes, setExpandedNotes] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const updateLightSection = () => {
      const section = sectionRef.current;
      if (!section) return;

      const rect = section.getBoundingClientRect();
      const viewportMiddle = window.innerHeight * 0.45;
      onSectionLightChange?.(rect.top <= viewportMiddle && rect.bottom >= viewportMiddle);
    };

    updateLightSection();
    window.addEventListener("scroll", updateLightSection, { passive: true });
    window.addEventListener("resize", updateLightSection);
    return () => {
      window.removeEventListener("scroll", updateLightSection);
      window.removeEventListener("resize", updateLightSection);
    };
  }, [onSectionLightChange]);

  const filteredExperiences = useMemo(() => {
    if (expFilter === "all") return EXPERIENCES;
    return EXPERIENCES.filter((e) => e.type === expFilter);
  }, [expFilter]);

  const toggleNote = (id: string) => {
    setExpandedNotes((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <section
      id="track-record"
      className="relative pb-16 sm:pb-32 border-t border-[#F3F4F1]/10"
    >
      <div className="space-y-14 sm:space-y-24">
        {/* Section Header + Experience / Leadership / Education Ledger */}
        <div ref={sectionRef} data-tone="light" className="relative">
          <div aria-hidden="true" className="absolute inset-0 bg-[#F3F4F1] z-[1]" />
          <div className="relative z-10 max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-16 sm:py-32">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10 sm:mb-12">
              <div>
                <RevealText
                  as="p"
                  className="font-mono text-xs uppercase tracking-[0.22em] text-[#047857] font-semibold mb-4"
                >
                  {SITE_CONFIG.copy.trackRecordEyebrow}
                </RevealText>
                <RevealText
                  as="h2"
                  fluidTextColor="white"
                  className="text-3xl sm:text-5xl lg:text-[3.25rem] font-extrabold leading-[1.06] tracking-tight text-[#0B0F10]"
                >
                  {SITE_CONFIG.copy.trackRecordHeadline}
                </RevealText>
              </div>

              <div className="grid w-full min-w-0 grid-cols-2 gap-2 sm:flex sm:w-auto">
                {(
                  [
                    ["all", "All"],
                    ["work", "Experience"],
                    ["leadership", "Leadership"],
                    ["education", "Education"],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setExpFilter(key)}
                    className={`flash-btn min-h-11 lg:min-h-0 min-w-0 whitespace-nowrap px-2 py-2 text-[10px] sm:flex-1 sm:px-2 sm:text-[10px] lg:flex-none lg:px-4 lg:text-xs font-semibold uppercase tracking-wider border transition-colors ${
                      expFilter === key
                        ? "bg-[#0B0F10] text-[#F3F4F1] border-[#0B0F10]"
                        : "bg-transparent text-[#0B0F10]/75 border-[#0B0F10]/20 hover:border-[#0B0F10]"
                    }`}
                  >
                    <RevealText fluidTextColor="white">{label}</RevealText>
                    <span aria-hidden="true" className="fluid-reveal-copy fluid-border-copy" />
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              {filteredExperiences.map((item) => (
                <div
                  key={`${item.role}-${item.organization}`}
                  className="rounded-2xl border border-[#0B0F10]/10 bg-[#FAFAF8] p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-3 lg:gap-6 items-start shadow-[0_14px_38px_-20px_rgba(11,15,16,0.12)]"
                >
                  <div className="lg:col-span-3 flex flex-wrap items-center gap-x-3 gap-y-2 lg:flex-col lg:items-start lg:gap-2">
                    <RevealText
                      as="div"
                      fluidReveal={false}
                      className="inline-flex w-fit items-center rounded-full border border-[#10B981]/25 bg-[#10B981]/[0.07] px-3 py-1.5 font-mono text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.1em] text-[#0B0F10]"
                    >
                      {item.period}
                    </RevealText>
                    <RevealText
                      as="div"
                      fluidReveal={false}
                      className="inline-flex w-fit items-center gap-1.5 font-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-[#0B0F10]/60"
                    >
                      <RevealText fluidTextColor="white" className="shrink-0 text-[#047857]">
                        <MapPin aria-hidden="true" className="h-3 w-3" />
                      </RevealText>
                      {item.location}
                    </RevealText>
                  </div>
                  <div className="lg:col-span-4">
                    <RevealText
                      as="h3"
                      fluidReveal={false}
                      className="text-lg sm:text-xl font-bold text-[#0B0F10]"
                    >
                      {item.role}
                    </RevealText>
                    <RevealText
                      as="p"
                      fluidReveal={false}
                      className="text-sm text-[#0B0F10] mt-0.5"
                    >
                      {item.organization}
                    </RevealText>
                  </div>
                  <RevealText
                    as="p"
                    fluidReveal={false}
                    className="lg:col-span-5 text-sm sm:text-base text-[#0B0F10] leading-relaxed"
                  >
                    {item.summary}
                  </RevealText>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Verified Certifications */}
        <div className="relative z-10 max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
          <div className="flex items-center gap-2.5 mb-6">
            <RevealText fluidTextColor="white" className="text-[#10B981]">
              <Award className="w-4 h-4" />
            </RevealText>
            <RevealText
              as="h3"
              fluidTextColor="white"
              className="font-mono text-xs uppercase tracking-[0.2em] text-[#F3F4F1]/70"
            >
              Verified Certifications
            </RevealText>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
            {CERTIFICATIONS.map((cert) => (
              <a
                key={cert.title}
                href={cert.verifyUrl}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor="VERIFY"
                className="group rounded-2xl border border-[#F3F4F1]/12 bg-[#12181A]/90 p-5 sm:p-6 flex flex-col justify-between gap-5 transition-colors duration-300 hover:border-[#F3F4F1]/35"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-[#10B981]">
                      <RevealText fluidTextColor="white">
                        <ShieldCheck className="w-3.5 h-3.5" />
                      </RevealText>
                      <RevealText fluidReveal={false}>Verified</RevealText>
                    </span>
                    {cert.date && (
                      <RevealText fluidReveal={false} className="font-mono text-[11px] text-[#F3F4F1]/50">
                        {cert.date}
                      </RevealText>
                    )}
                  </div>
                  <RevealText
                    as="h4"
                    fluidReveal={false}
                    className="text-lg font-bold text-[#F3F4F1] leading-snug"
                  >
                    {cert.title}
                  </RevealText>
                  <RevealText fluidReveal={false} as="p" className="text-xs text-[#F3F4F1]/60 mt-1">
                    {cert.issuer}
                  </RevealText>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#F3F4F1]/80 group-hover:text-[#10B981] transition-colors">
                  <RevealText fluidReveal={false} className="whitespace-nowrap">
                    Inspect Credential
                  </RevealText>
                  <RevealText fluidTextColor="white" className="shrink-0">
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </RevealText>
                </span>
              </a>
            ))}
          </div>
        </div>

        {/* Mentor Recommendations (Balanced 2-column grid with verbatim excerpt + full note toggle) */}
        <div className="relative z-10 max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div>
              <RevealText
                as="p"
                fluidTextColor="white"
                className="font-mono text-xs uppercase tracking-[0.2em] text-[#10B981] mb-2"
              >
                Mentor Notes
              </RevealText>
              <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#F3F4F1]">
                Verified LinkedIn Recommendations
              </h3>
            </div>
            <a
              href={SITE_CONFIG.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-[#F3F4F1]/70 hover:text-[#10B981] transition-colors"
            >
              <RevealText fluidTextColor="white" className="whitespace-nowrap">
                View on LinkedIn
              </RevealText>
              <RevealText fluidTextColor="white" className="shrink-0">
                <ArrowUpRight className="w-3.5 h-3.5" />
              </RevealText>
            </a>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {TESTIMONIALS.map((t) => {
              const isExpanded = Boolean(expandedNotes[t.id]);
              return (
                <article
                  key={t.id}
                  className="rounded-2xl border border-[#F3F4F1]/12 bg-[#12181A]/90 p-6 sm:p-8 flex flex-col justify-between gap-6 transition-colors duration-300 hover:border-[#F3F4F1]/35"
                >
                  <div>
                    <RevealText
                      as="div"
                      fluidReveal={false}
                      className="font-mono text-[11px] uppercase tracking-wider text-[#10B981] mb-4"
                    >
                      {t.context}
                    </RevealText>
                    <RevealText
                      as="blockquote"
                      fluidReveal={false}
                      className="text-base sm:text-lg text-[#F3F4F1]/90 leading-relaxed font-normal"
                    >
                      {`“${isExpanded ? t.fullQuote : t.excerpt}”`}
                    </RevealText>
                  </div>

                  <div className="pt-5 border-t border-[#F3F4F1]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <RevealText as="div" fluidReveal={false} className="font-bold text-[#F3F4F1]">
                        {t.name}
                      </RevealText>
                      <RevealText
                        as="div"
                        fluidReveal={false}
                        className="text-xs text-[#F3F4F1]/60 leading-relaxed mt-0.5"
                      >
                        {t.role}
                      </RevealText>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <button
                        type="button"
                        onClick={() => toggleNote(t.id)}
                        aria-expanded={isExpanded}
                        className="flash-btn inline-flex items-center gap-1.5 border border-[#F3F4F1]/20 px-3.5 py-2 text-xs font-semibold text-[#F3F4F1] hover:border-[#10B981]"
                      >
                        {isExpanded ? "Show excerpt" : "Read full note"}
                        {isExpanded ? (
                          <ChevronUp className="w-3.5 h-3.5" />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5" />
                        )}
                      </button>

                      <a
                        href={t.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`View ${t.name}'s recommendation on LinkedIn`}
                        className="w-9 h-9 rounded-full border border-[#F3F4F1]/18 flex items-center justify-center text-[#F3F4F1] hover:bg-[#10B981] hover:text-[#0B0F10] hover:border-[#10B981] transition-colors"
                      >
                        <ArrowUpRight className="w-4 h-4" />
                      </a>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
