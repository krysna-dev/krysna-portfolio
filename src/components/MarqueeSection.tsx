"use client";

import React from "react";
import { ArrowRight } from "lucide-react";
import { MARQUEE_ITEMS, SITE_CONFIG } from "@/data/portfolio";
import { RevealText } from "./RevealText";

interface MarqueeSectionProps {
  onExploreCapabilities: () => void;
}

export function MarqueeSection({ onExploreCapabilities }: MarqueeSectionProps) {
  return (
    <section data-tone="dark" className="relative py-12 sm:py-24 overflow-hidden">
      <div className="relative z-10 overflow-hidden border-y border-[rgba(243,244,241,0.08)] py-5 sm:py-7">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 mb-4">
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#10B981]">
            Selected work
          </p>
        </div>
        <div className="work-marquee-viewport">
          <div className="work-marquee-track">
            {[0, 1].map((copy) => (
              <div
                key={copy}
                className="work-marquee-group"
                aria-hidden={copy === 1}
                role="list"
              >
                {MARQUEE_ITEMS.map((item, index) => (
                  <div
                    key={`${item.label}-${index}`}
                    className="work-marquee-item"
                    role="listitem"
                  >
                    <div>
                      <p className="text-lg sm:text-xl lg:text-2xl font-medium tracking-[-0.03em] text-[#F3F4F1] whitespace-nowrap">
                        {item.label}
                      </p>
                      <p className="mt-1 font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.1em] text-[#F3F4F1]/60 whitespace-nowrap">
                        {item.tag}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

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
