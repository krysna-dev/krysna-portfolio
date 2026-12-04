"use client";

import React, { useRef, useState } from "react";
import { ArrowDownRight, Play } from "lucide-react";
import { SITE_CONFIG } from "@/data/portfolio";
import { RevealText } from "./RevealText";

interface HeroSectionProps {
  onSeeReceipts: () => void;
  onStartTour: () => void;
}

export function HeroSection({ onSeeReceipts, onStartTour }: HeroSectionProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const handleCardMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: Number((-py * 14).toFixed(2)),
      ry: Number((px * 14).toFixed(2)),
    });
  };

  const handleCardLeave = () => {
    setTilt({ rx: 0, ry: 0 });
  };

  return (
    <section
      id="hero"
      data-tone="dark"
      className="relative min-h-screen flex flex-col justify-between bg-[#0B0F10] pt-28 sm:pt-32 pb-8 sm:pb-12 px-5 sm:px-8 lg:px-12 overflow-hidden"
    >
      {/* Subtle emerald ambient glow */}
      <div aria-hidden="true" className="absolute inset-0 ambient-emerald-top pointer-events-none z-[1]" />

      <div className="hero-content relative z-10 max-w-[1440px] w-full mx-auto flex-1 flex flex-col justify-center">
        {/* Eyebrow */}
        <div className="hero-eyebrow flex flex-wrap items-center gap-3 mb-6 sm:mb-8">
          <span className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-[#F3F4F1]/70">
            <span className="w-2 h-2 rounded-full bg-[#10B981]" />
            <RevealText fluidTextColor="white">
              {SITE_CONFIG.name} · BSc.IT ’27 · Kathmandu
            </RevealText>
          </span>
        </div>

        {/* Display Headline + Inline 3D Mouse-Tilt Card (weflash.studio hero pattern) */}
        <h1 className="sr-only">
          {SITE_CONFIG.copy.heroLine1} {SITE_CONFIG.copy.heroLine2} {SITE_CONFIG.copy.heroLine3}
        </h1>

        <div aria-hidden="true" className="space-y-1 sm:space-y-2 select-none">
          <RevealText
            as="div"
            fluidReveal={false}
            className="text-[12vw] sm:text-[9.5vw] lg:text-[7.2rem] xl:text-[8.2rem] font-extrabold uppercase leading-[0.9] tracking-[-0.04em] text-[#F3F4F1]"
          >
            {SITE_CONFIG.copy.heroLine1}
          </RevealText>

          <div className="flex flex-wrap items-center gap-4 sm:gap-7">
            <RevealText
              fluidReveal={false}
              className="text-[12vw] sm:text-[9.5vw] lg:text-[7.2rem] xl:text-[8.2rem] font-extrabold uppercase leading-[0.9] tracking-[-0.04em] text-[#F3F4F1]"
            >
              {SITE_CONFIG.copy.heroLine2}
            </RevealText>

            {/* Inline 3D Tiltable Interactive Evidence Card */}
            <div
              ref={cardRef}
              onMouseMove={handleCardMove}
              onMouseLeave={handleCardLeave}
              className="hidden md:block w-56 lg:w-64 xl:w-72 shrink-0"
              style={{ perspective: "900px" }}
            >
              <div
                className="rounded-xl border border-[#F3F4F1]/15 bg-[#12181A]/95 p-4 shadow-2xl transition-transform duration-200 ease-out"
                style={{
                  transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
                }}
              >
                <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-widest text-[#F3F4F1]/55 mb-3">
                  <RevealText fluidTextColor="white">4-Lens Matrix</RevealText>
                  <span className="text-[#10B981]">LIVE</span>
                </div>
                <div className="grid grid-cols-2 gap-1.5 font-mono text-[11px]">
                  <div className="rounded bg-[#F3F4F1]/5 px-2.5 py-2 border border-[#F3F4F1]/10 transition-all duration-200 ease-out hover:-translate-y-1 hover:border-[#10B981]/55 hover:bg-[#10B981]/[0.08] hover:shadow-lg motion-reduce:transition-none motion-reduce:hover:translate-y-0">
                    <div className="text-[#10B981] font-semibold">01</div>
                    <div className="text-[#F3F4F1]/90 mt-0.5"><RevealText fluidTextColor="white">Data &amp; BI</RevealText></div>
                  </div>
                  <div className="rounded bg-[#F3F4F1]/5 px-2.5 py-2 border border-[#F3F4F1]/10 transition-all duration-200 ease-out hover:-translate-y-1 hover:border-[#10B981]/55 hover:bg-[#10B981]/[0.08] hover:shadow-lg motion-reduce:transition-none motion-reduce:hover:translate-y-0">
                    <div className="text-[#10B981] font-semibold">02</div>
                    <div className="text-[#F3F4F1]/90 mt-0.5"><RevealText fluidTextColor="white">QA &amp; Testing</RevealText></div>
                  </div>
                  <div className="rounded bg-[#F3F4F1]/5 px-2.5 py-2 border border-[#F3F4F1]/10 transition-all duration-200 ease-out hover:-translate-y-1 hover:border-[#10B981]/55 hover:bg-[#10B981]/[0.08] hover:shadow-lg motion-reduce:transition-none motion-reduce:hover:translate-y-0">
                    <div className="text-[#10B981] font-semibold">03</div>
                    <div className="text-[#F3F4F1]/90 mt-0.5"><RevealText fluidTextColor="white">Applied AI</RevealText></div>
                  </div>
                  <div className="rounded bg-[#F3F4F1]/5 px-2.5 py-2 border border-[#F3F4F1]/10 transition-all duration-200 ease-out hover:-translate-y-1 hover:border-[#10B981]/55 hover:bg-[#10B981]/[0.08] hover:shadow-lg motion-reduce:transition-none motion-reduce:hover:translate-y-0">
                    <div className="text-[#10B981] font-semibold">04</div>
                    <div className="text-[#F3F4F1]/90 mt-0.5"><RevealText fluidTextColor="white">UI &amp; Web</RevealText></div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <RevealText
            as="div"
            fluidTextColor="dark"
            className="text-[12vw] sm:text-[9.5vw] lg:text-[7.2rem] xl:text-[8.2rem] font-extrabold uppercase leading-[0.9] tracking-[-0.04em] text-[#10B981]"
          >
            {SITE_CONFIG.copy.heroLine3}
          </RevealText>
        </div>

        {/* Bottom Hero Row: Positioning Intro + Dual CTAs */}
        <div className="mt-10 sm:mt-14 pt-8 border-t border-[#F3F4F1]/12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <RevealText
            as="p"
            fluidTextColor="white"
            className="lg:col-span-6 text-base sm:text-lg lg:text-xl text-[#F3F4F1]/82 leading-relaxed max-w-2xl"
          >
            {SITE_CONFIG.copy.heroIntro}
          </RevealText>

          <div className="lg:col-span-6 flex flex-wrap items-center lg:justify-end gap-3.5">
            <button
              type="button"
              onClick={onSeeReceipts}
              data-cursor="RECEIPTS"
              className="flash-btn inline-flex items-center gap-2.5 border border-[#F3F4F1]/55 bg-[#10B981] text-[#0B0F10] hover:bg-[#34D399] px-6 sm:px-7 py-3.5 sm:py-4 text-sm sm:text-base font-bold tracking-wide"
            >
              {SITE_CONFIG.copy.heroPrimaryCta}
              <ArrowDownRight className="w-4 h-4 stroke-[2.5]" />
            </button>

            <button
              type="button"
              onClick={onStartTour}
              data-cursor="FLASH TOUR"
              className="flash-btn flash-glint inline-flex items-center gap-2.5 border border-[#F3F4F1]/25 bg-transparent text-[#F3F4F1] hover:border-[#10B981] px-6 py-3.5 sm:py-4 text-sm sm:text-base font-semibold tracking-wide"
            >
              <RevealText fluidTextColor="white" className="text-[#10B981]">
                <Play className="w-3.5 h-3.5 fill-current" />
              </RevealText>
              <RevealText fluidReveal={false}>{SITE_CONFIG.copy.heroSecondaryCta}</RevealText>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
