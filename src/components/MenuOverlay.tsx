"use client";

import React, { useEffect, useState } from "react";
import { ArrowUpRight, Check, Copy, Download, Droplets } from "lucide-react";
import { SITE_CONFIG } from "@/data/portfolio";
import { RevealText } from "./RevealText";

interface MenuOverlayProps {
  open: boolean;
  onClose: () => void;
  onNavigateSection: (id: string) => void;
  fluidEnabled: boolean;
  onToggleFluid: () => void;
}

const NAV_LINKS = [
  { id: "projects", label: "PROJECTS", hint: "Case Studies" },
  { id: "capabilities", label: "CAPABILITIES", hint: "Four Lenses" },
  { id: "track-record", label: "TRACK RECORD", hint: "Experience & Notes" },
  { id: "contact", label: "CONTACT", hint: "Kathmandu · Remote" },
];

export function MenuOverlay({
  open,
  onClose,
  onNavigateSection,
  fluidEnabled,
  onToggleFluid,
}: MenuOverlayProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && open) onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(SITE_CONFIG.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored
    }
  };

  const handleLinkClick = (id: string) => {
    onClose();
    setTimeout(() => onNavigateSection(id), 180);
  };

  return (
    <div
      id="krysna-menu-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Site navigation"
      aria-hidden={!open}
      inert={!open}
      className={`fixed inset-0 z-30 bg-[#F3F4F1] text-[#0B0F10] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] overflow-y-auto ${
        open ? "opacity-100 pointer-events-auto translate-y-0" : "opacity-0 pointer-events-none -translate-y-4"
      }`}
    >
      <div className="min-h-screen max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 pt-28 pb-12 flex flex-col justify-start sm:justify-between gap-4 sm:gap-12">
        {/* Primary Oversized Nav Links (weflash.studio hover-dimming effect) */}
        <nav className="flex flex-col gap-2 sm:gap-4" aria-label="Primary sections">
          {NAV_LINKS.map((item, idx) => {
            const dimmed = hoveredIdx !== null && hoveredIdx !== idx;
            return (
              <button
                key={item.id}
                type="button"
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                onClick={() => handleLinkClick(item.id)}
                className={`group text-left flex items-baseline justify-between border-b border-[#0B0F10]/10 py-3 sm:py-4 transition-opacity duration-300 ${
                  dimmed ? "opacity-25" : "opacity-100"
                }`}
              >
                <span className="text-3xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight uppercase group-hover:translate-x-3 transition-transform duration-300">
                  {item.label}
                </span>
                <span className="hidden sm:block font-mono text-xs sm:text-sm uppercase tracking-widest text-[#0B0F10]/60 group-hover:text-[#047857]">
                  <RevealText fluidTextColor="white">{item.hint}</RevealText>
                </span>
              </button>
            );
          })}
        </nav>

        {/* Bottom Metadata & Action Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 items-end pt-0 sm:pt-4">
          <div className="space-y-1.5">
            <RevealText
              as="p"
              fluidTextColor="white"
              className="font-mono text-xs uppercase tracking-widest text-[#0B0F10]/55"
            >
              Direct Contact
            </RevealText>
            <div className="flex flex-wrap items-center gap-3">
              <a
                href={`mailto:${SITE_CONFIG.email}`}
                className="text-sm sm:text-base font-semibold hover:text-[#047857] transition-colors"
              >
                {SITE_CONFIG.email}
              </a>
              <button
                type="button"
                onClick={handleCopyEmail}
                className="inline-flex items-center gap-1.5 text-xs font-mono uppercase px-2.5 py-1 rounded-full bg-[#0B0F10]/5 hover:bg-[#10B981]/20 transition-colors"
              >
                {copied ? (
                  <RevealText fluidTextColor="white" className="text-[#047857]">
                    <Check className="w-3 h-3" />
                  </RevealText>
                ) : (
                  <Copy className="w-3 h-3" />
                )}
                {copied ? "Copied" : "Copy"}
              </button>
            </div>
            <RevealText as="p" fluidTextColor="white" className="text-xs text-[#0B0F10]/65">
              {SITE_CONFIG.location}
            </RevealText>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-sm font-semibold">
            <a
              href={SITE_CONFIG.github}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 hover:text-[#047857] transition-colors"
            >
              GitHub
              <RevealText fluidTextColor="white">
                <ArrowUpRight className="w-4 h-4" />
              </RevealText>
            </a>
            <a
              href={SITE_CONFIG.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 hover:text-[#047857] transition-colors"
            >
              LinkedIn
              <RevealText fluidTextColor="white">
                <ArrowUpRight className="w-4 h-4" />
              </RevealText>
            </a>
            <button
              type="button"
              onClick={onToggleFluid}
              className="inline-flex items-center gap-1.5 text-xs font-mono uppercase px-3 py-1.5 rounded-full border border-[#0B0F10]/15 hover:border-[#0D9468]"
            >
              <RevealText
                fluidTextColor="white"
                className={fluidEnabled ? "text-[#047857]" : "opacity-50"}
              >
                <Droplets className="w-3.5 h-3.5" />
              </RevealText>
              Fluid: {fluidEnabled ? "ON" : "OFF"}
            </button>
          </div>

          <div className="md:text-right">
            <a
              href="/Krishna_Bala_Shrestha_CV.pdf"
              download="Krishna_Bala_Shrestha_CV.pdf"
              aria-label={`Download ${SITE_CONFIG.name}'s CV`}
              className="flash-btn inline-flex items-center gap-2 border border-[#F3F4F1]/55 bg-[#0B0F10] text-[#F3F4F1] hover:bg-[#10B981] hover:text-[#0B0F10] px-6 py-3.5 text-sm font-bold tracking-wide"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              Download CV
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
