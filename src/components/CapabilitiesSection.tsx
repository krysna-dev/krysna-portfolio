"use client";

import React from "react";
import { ArrowUpRight } from "lucide-react";
import { CAPABILITIES, CapabilityCategory, SITE_CONFIG } from "@/data/portfolio";
import { RevealText } from "./RevealText";

interface CapabilitiesSectionProps {
  onSelectCategory?: (category: CapabilityCategory) => void;
}

export function CapabilitiesSection({ onSelectCategory }: CapabilitiesSectionProps) {
  return (
    <section
      id="capabilities"
      data-tone="dark"
      className="relative py-16 sm:py-32 px-5 sm:px-8 lg:px-12 overflow-hidden"
    >
      <div className="relative z-10 max-w-[1440px] mx-auto">
        {/* Header + Oversized Stacked Pillars (weflash.studio Services rhythm) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-end mb-14 sm:mb-20">
          <div className="lg:col-span-6">
            <RevealText
              as="p"
              className="font-mono text-xs uppercase tracking-[0.22em] text-[#10B981] font-semibold mb-4"
            >
              {SITE_CONFIG.copy.capabilitiesEyebrow}
            </RevealText>
            <RevealText
              as="h2"
              fluidReveal={false}
              className="text-3xl sm:text-5xl lg:text-[3.25rem] font-extrabold leading-[1.06] tracking-tight text-[#F3F4F1] whitespace-pre-line"
            >
              {SITE_CONFIG.copy.capabilitiesHeadline}
            </RevealText>
          </div>

          <div className="lg:col-span-6 flex flex-col lg:items-end justify-end select-none">
            {CAPABILITIES.map((cap, idx) => (
              <RevealText
                key={cap.id}
                as="div"
                fluidTextColor={idx === 0 ? "dark" : "white"}
                className={`text-2xl sm:text-4xl lg:text-[2.6rem] font-extrabold uppercase leading-[0.98] tracking-tight transition-colors ${
                  idx === 0 ? "text-[#10B981]" : "text-[#F3F4F1]/22 hover:text-[#F3F4F1]/80"
                }`}
              >
                {cap.title}
              </RevealText>
            ))}
          </div>
        </div>

        {/* Consistent 2x2 Grid of All 4 Capability Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
          {CAPABILITIES.map((cap) => (
            <article
              key={cap.id}
              className="group rounded-2xl border border-[#F3F4F1]/12 bg-[#12181A]/90 p-6 sm:p-8 flex flex-col justify-between transition-colors duration-300 hover:border-[#F3F4F1]/35"
            >
              <div>
                <div className="flex items-center justify-between gap-4 mb-6">
                  <div className="flex items-center gap-3">
                    <RevealText
                      fluidReveal={false}
                      className="font-mono text-xs font-bold text-[#A7F3D0]"
                    >
                      {cap.number}
                    </RevealText>
                    <RevealText
                      fluidReveal={false}
                      className="font-mono text-xs uppercase tracking-widest text-[#F3F4F1]/55"
                    >
                      {cap.title}
                    </RevealText>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectCategory?.(cap.title)}
                    aria-label={`View work related to ${cap.title}`}
                    className="w-10 h-10 rounded-full border border-[#F3F4F1]/18 flex items-center justify-center text-[#F3F4F1] group-hover:bg-[#10B981] group-hover:text-[#0B0F10] group-hover:border-[#10B981] transition-colors"
                  >
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                </div>

                <RevealText
                  as="h3"
                  fluidReveal={false}
                  className="text-xl sm:text-2xl font-bold leading-snug text-[#F3F4F1] mb-3"
                >
                  {cap.headline}
                </RevealText>
                <RevealText
                  as="p"
                  fluidReveal={false}
                  className="text-sm sm:text-base text-[#F3F4F1]/70 leading-relaxed mb-6"
                >
                  {cap.description}
                </RevealText>
              </div>

              <div className="pt-5 border-t border-[#F3F4F1]/10 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-1.5">
                  {cap.tools.map((tool) => (
                    <RevealText
                      key={tool}
                      fluidReveal={false}
                      className="font-mono text-[11px] px-2.5 py-1 rounded-full bg-[#F3F4F1]/[0.06] text-[#F3F4F1]/80"
                    >
                      {tool}
                    </RevealText>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
