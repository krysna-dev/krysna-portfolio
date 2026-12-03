"use client";

import React from "react";
import { ArrowRight } from "lucide-react";
import { MARQUEE_ITEMS, SITE_CONFIG } from "@/data/portfolio";
import { RevealText } from "./RevealText";

interface MarqueeSectionProps {
  onExploreCapabilities: () => void;
}

export function MarqueeSection({ onExploreCapabilities }: MarqueeSectionProps) {
  const repeated = [...MARQUEE_ITEMS, ...MARQUEE_ITEMS];

  return (
    <section data-tone="dark" className="relative py-12 sm:py-24 overflow-hidden">
      {/* Infinite Marquee Strip */}
      <div className="relative z-10 border-y border-[#F3F4F1]/10 py-5 marquee-wrap overflow-hidden">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 mb-3">
          <RevealText
            as="p"
            fluidTextColor="white"
            className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#F3F4F1]/45"
          >
            Delivered across builds, datasets, audits &amp; campus teams
          </RevealText>
        </div>
        <div className="animate-marquee flex items-center gap-4 px-4">
          {repeated.map((item, index) => (
            <div
              key={`${item.label}-${index}`}
              className="shrink-0 inline-flex items-center gap-3 rounded-full border border-[#F3F4F1]/12 bg-[#0B0F10]/95 px-4 py-2"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]" />
              <RevealText
                fluidTextColor="white"
                className="text-sm font-semibold text-[#F3F4F1]/90 whitespace-nowrap"
              >
                {item.label}
              </RevealText>
              <RevealText
                fluidTextColor="white"
                className="font-mono text-[11px] uppercase tracking-wider text-[#F3F4F1]/50 whitespace-nowrap"
              >
                {item.tag}
              </RevealText>
            </div>
          ))}
        </div>
      </div>

      {/* Claim / Statement Beat (weflash.studio editorial pause) */}
      <div className="relative z-10 max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 pt-16 sm:pt-28 pb-8">
        <div className="max-w-4xl">
          <RevealText
            as="p"
            className="font-mono text-xs uppercase tracking-[0.2em] text-[#10B981] mb-5"
          >
            Why four disciplines
          </RevealText>
          <RevealText
            as="h2"
            fluidReveal={false}
            className="text-3xl sm:text-5xl lg:text-[3.4rem] font-bold leading-[1.1] tracking-tight text-[#F3F4F1]"
          >
            {SITE_CONFIG.copy.claimHeadline}
          </RevealText>
          <button
            type="button"
            onClick={onExploreCapabilities}
            className="mt-8 inline-flex items-center gap-2.5 text-sm sm:text-base font-semibold text-[#F3F4F1] hover:text-[#10B981] transition-colors group"
          >
            <RevealText fluidTextColor="dark">{SITE_CONFIG.copy.claimCta}</RevealText>
            <RevealText fluidTextColor="white" className="text-[#10B981]">
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </RevealText>
          </button>
        </div>
      </div>
    </section>
  );
}
