"use client";

import React, { useMemo, useState } from "react";
import { ArrowUpRight, Award, ChevronDown, ChevronUp, ShieldCheck } from "lucide-react";
import {
  CERTIFICATIONS,
  EXPERIENCES,
  ExperienceItem,
  SITE_CONFIG,
  TESTIMONIALS,
} from "@/data/portfolio";
import { RevealText } from "./RevealText";

type ExpFilter = "all" | ExperienceItem["type"];

export function TrackRecordSection() {
  const [expFilter, setExpFilter] = useState<ExpFilter>("all");
  const [expandedNotes, setExpandedNotes] = useState<Record<string, boolean>>({});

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
      data-tone="dark"
      className="relative py-24 sm:py-32 px-5 sm:px-8 lg:px-12 border-t border-[#F3F4F1]/10"
    >
      <div className="relative z-10 max-w-[1440px] mx-auto space-y-20 sm:space-y-24">
        {/* Section Header + Experience / Leadership / Education Ledger */}
        <div>
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10 sm:mb-12">
            <div>
              <RevealText
                as="p"
                className="font-mono text-xs uppercase tracking-[0.22em] text-[#10B981] font-semibold mb-4"
              >
                {SITE_CONFIG.copy.trackRecordEyebrow}
              </RevealText>
              <RevealText
                as="h2"
                className="text-3xl sm:text-5xl lg:text-[3.25rem] font-extrabold leading-[1.06] tracking-tight text-[#F3F4F1]"
              >
                {SITE_CONFIG.copy.trackRecordHeadline}
              </RevealText>
            </div>

            <div className="flex flex-wrap gap-2">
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
                  className={`flash-btn px-4 py-2 text-xs font-semibold uppercase tracking-wider border transition-colors ${
                    expFilter === key
                      ? "bg-[#F3F4F1] text-[#0B0F10] border-[#F3F4F1]"
                      : "bg-transparent text-[#F3F4F1]/70 border-[#F3F4F1]/20 hover:border-[#F3F4F1]"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="divide-y divide-[#F3F4F1]/12 border-y border-[#F3F4F1]/12">
            {filteredExperiences.map((item) => (
              <div
                key={`${item.role}-${item.organization}`}
                className="py-6 sm:py-7 grid grid-cols-1 lg:grid-cols-12 gap-3 lg:gap-6 items-start"
              >
                <div className="lg:col-span-3 font-mono text-xs uppercase tracking-wider text-[#F3F4F1]/55">
                  <RevealText as="div">{item.period}</RevealText>
                  <RevealText as="div" className="text-[#10B981] mt-1">{item.location}</RevealText>
                </div>
                <div className="lg:col-span-4">
                  <RevealText as="h3" className="text-lg sm:text-xl font-bold text-[#F3F4F1]">
                    {item.role}
                  </RevealText>
                  <RevealText as="p" className="text-sm text-[#F3F4F1]/70 mt-0.5">
                    {item.organization}
                  </RevealText>
                </div>
                <RevealText
                  as="p"
                  className="lg:col-span-5 text-sm sm:text-base text-[#F3F4F1]/75 leading-relaxed"
                >
                  {item.summary}
                </RevealText>
              </div>
            ))}
          </div>
        </div>

        {/* Verified Certifications */}
        <div>
          <div className="flex items-center gap-2.5 mb-6">
            <Award className="w-4 h-4 text-[#10B981]" />
            <h3 className="font-mono text-xs uppercase tracking-[0.2em] text-[#F3F4F1]/70">
              Verified Certifications
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
            {CERTIFICATIONS.map((cert) => (
              <a
                key={cert.title}
                href={cert.verifyUrl}
                target="_blank"
                rel="noreferrer"
                data-cursor="VERIFY"
                className="group rounded-2xl border border-[#F3F4F1]/12 bg-transparent p-5 sm:p-6 flex flex-col justify-between gap-5 hover:border-[#10B981]/60 transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-[#10B981]">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <RevealText>Verified</RevealText>
                    </span>
                    {cert.date && (
                      <RevealText className="font-mono text-[11px] text-[#F3F4F1]/50">
                        {cert.date}
                      </RevealText>
                    )}
                  </div>
                  <RevealText as="h4" className="text-lg font-bold text-[#F3F4F1] leading-snug">
                    {cert.title}
                  </RevealText>
                  <RevealText as="p" className="text-xs text-[#F3F4F1]/60 mt-1">
                    {cert.issuer}
                  </RevealText>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#F3F4F1]/80 group-hover:text-[#10B981] transition-colors">
                  Inspect Credential
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </span>
              </a>
            ))}
          </div>
        </div>

        {/* Mentor Recommendations (Balanced 2-column grid with verbatim excerpt + full note toggle) */}
        <div>
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#10B981] mb-2">
                Mentor Notes
              </p>
              <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#F3F4F1]">
                Verified LinkedIn Recommendations
              </h3>
            </div>
            <a
              href={SITE_CONFIG.linkedin}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-[#F3F4F1]/70 hover:text-[#10B981] transition-colors"
            >
              View on LinkedIn <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {TESTIMONIALS.map((t) => {
              const isExpanded = Boolean(expandedNotes[t.id]);
              return (
                <article
                  key={t.id}
                  className="rounded-2xl border border-[#F3F4F1]/12 bg-transparent p-6 sm:p-8 flex flex-col justify-between gap-6"
                >
                  <div>
                    <RevealText
                      as="div"
                      className="font-mono text-[11px] uppercase tracking-wider text-[#10B981] mb-4"
                    >
                      {t.context}
                    </RevealText>
                    <RevealText
                      as="blockquote"
                      className="text-base sm:text-lg text-[#F3F4F1]/90 leading-relaxed font-normal"
                    >
                      {`“${isExpanded ? t.fullQuote : t.excerpt}”`}
                    </RevealText>
                  </div>

                  <div className="pt-5 border-t border-[#F3F4F1]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <RevealText as="div" className="font-bold text-[#F3F4F1]">
                        {t.name}
                      </RevealText>
                      <RevealText as="div" className="text-xs text-[#F3F4F1]/60 leading-relaxed mt-0.5">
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
                        rel="noreferrer"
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
