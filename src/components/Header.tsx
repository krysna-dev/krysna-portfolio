"use client";

import React from "react";
import { Droplets, Mail, Menu, X } from "lucide-react";
import { KMonogram, KrysnaWordmark } from "./Brand";
import { SITE_CONFIG } from "@/data/portfolio";
import { RevealText } from "./RevealText";

interface HeaderProps {
  isLightSection: boolean;
  isScrolled: boolean;
  menuOpen: boolean;
  onToggleMenu: () => void;
  fluidEnabled: boolean;
  onToggleFluid: () => void;
  onNavigateSection: (id: string) => void;
}

export function Header({
  isLightSection,
  isScrolled,
  menuOpen,
  onToggleMenu,
  fluidEnabled,
  onToggleFluid,
  onNavigateSection,
}: HeaderProps) {
  const tone: "dark" | "light" = menuOpen || isLightSection ? "light" : "dark";

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-40 px-4 sm:px-8 lg:px-12 py-4 pointer-events-none">
        <div className="max-w-[1440px] mx-auto flex items-center justify-between gap-4">
          {/* Brand Logo Pill (uses subtle backdrop when scrolled so it never collides illegibly) */}
          <button
            type="button"
            onClick={() => onNavigateSection("hero")}
            className={`pointer-events-auto flex items-center gap-3 px-3 py-1.5 rounded-full transition-all duration-300 ${
              isScrolled && !menuOpen
                ? isLightSection
                  ? "bg-[#F3F4F1]/85 backdrop-blur-md border border-[#0B0F10]/10 shadow-sm"
                  : "bg-[#0B0F10]/80 backdrop-blur-md border border-[#F3F4F1]/10"
                : "bg-transparent"
            }`}
            aria-label="Scroll to top"
          >
            <KMonogram tone={tone} priority className="h-8 sm:h-9 w-auto shrink-0" />
            <KrysnaWordmark
              tone={tone}
              priority
              className="h-4 sm:h-[18px] w-auto hidden sm:block"
            />
          </button>

          {/* Right Controls: Fluid Cursor ON/OFF Toggle + Menu Pill */}
          <div className="pointer-events-auto flex items-center gap-2.5">
            <button
              type="button"
              onClick={onToggleFluid}
              aria-pressed={fluidEnabled}
              title={fluidEnabled ? "Turn fluid cursor off" : "Turn fluid cursor on"}
              className={`flash-btn flex items-center gap-2 px-3.5 py-2 text-xs font-semibold tracking-wider uppercase border transition-colors ${
                tone === "light"
                  ? "border-[#0B0F10]/45 bg-[#F3F4F1]/90 text-[#0B0F10] hover:border-[#0B0F10]"
                  : "border-[#F3F4F1]/45 bg-[#0B0F10]/85 text-[#F3F4F1] hover:border-[#10B981]"
              } backdrop-blur-md`}
            >
              <RevealText
                fluidTextColor="white"
                className={`shrink-0 transition-colors ${
                  fluidEnabled ? (tone === "light" ? "text-[#047857]" : "text-[#10B981]") : "opacity-45"
                }`}
              >
                <Droplets className="w-3.5 h-3.5" />
              </RevealText>
              <span className="hidden sm:inline">Fluid</span>
              <span
                className={`font-mono text-[10px] px-1.5 py-0.5 rounded ${
                  fluidEnabled
                    ? tone === "light"
                      ? "bg-[#047857]/5 text-[#047857]"
                      : "bg-[#10B981]/15 text-[#10B981]"
                    : tone === "light"
                    ? "bg-[#0B0F10]/10 text-[#0B0F10]/60"
                    : "bg-[#F3F4F1]/10 text-[#F3F4F1]/60"
                }`}
              >
                <RevealText fluidTextColor="white">{fluidEnabled ? "ON" : "OFF"}</RevealText>
              </span>
            </button>

            <button
              type="button"
              onClick={onToggleMenu}
              aria-expanded={menuOpen}
              aria-controls="krysna-menu-overlay"
              aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
              className={`flash-btn flex items-center gap-2.5 px-4 sm:px-5 py-2 text-xs sm:text-sm font-semibold tracking-wide uppercase transition-colors ${
                menuOpen
                  ? "border border-[#F3F4F1]/70 bg-[#0B0F10] text-[#F3F4F1]"
                  : tone === "light"
                  ? "border border-[#F3F4F1]/70 bg-[#0B0F10] text-[#F3F4F1] hover:bg-[#10B981] hover:text-[#0B0F10]"
                  : "border border-[#0B0F10]/70 bg-[#F3F4F1] text-[#0B0F10] hover:bg-[#10B981] hover:text-[#0B0F10]"
              }`}
            >
              <span className="hidden sm:inline">{menuOpen ? "Close" : "Menu"}</span>
              {menuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Scroll-triggered Floating Quick-Contact FAB (matching weflash.studio rhythm) */}
      <a
        href={`mailto:${SITE_CONFIG.email}`}
        data-cursor="EMAIL"
        aria-label={`Email ${SITE_CONFIG.name}`}
        className={`fixed bottom-6 right-6 z-40 w-12 h-12 rounded-full flex items-center justify-center shadow-lg transition-all duration-300 flash-btn ${
          isScrolled && !menuOpen
            ? "opacity-100 translate-y-0 pointer-events-auto"
            : "opacity-0 translate-y-4 pointer-events-none"
        } ${
          isLightSection
            ? "border border-[#F3F4F1]/70 bg-[#0B0F10] text-[#F3F4F1] hover:bg-[#10B981] hover:text-[#0B0F10]"
            : "border border-[#0B0F10]/70 bg-[#F3F4F1] text-[#0B0F10] hover:bg-[#10B981] hover:text-[#0B0F10]"
        }`}
      >
        <Mail className="w-5 h-5" />
      </a>
    </>
  );
}
