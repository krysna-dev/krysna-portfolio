"use client";

import React, { useState } from "react";
import { ArrowUpRight, Check, Copy, Github, Linkedin, Mail, MapPin } from "lucide-react";
import { KrysnaWordmark } from "./Brand";
import { SITE_CONFIG } from "@/data/portfolio";
import { RevealText } from "./RevealText";

interface FooterSectionProps {
  onNavigateSection: (id: string) => void;
}

export function FooterSection({ onNavigateSection }: FooterSectionProps) {
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(SITE_CONFIG.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Clipboard fallback ignored
    }
  };

  return (
    <footer
      id="contact"
      data-tone="dark"
      className="relative pt-16 sm:pt-32 pb-10 px-5 sm:px-8 lg:px-12 border-t border-[#F3F4F1]/10 overflow-hidden"
    >
      {/* Restrained emerald ambient glow */}
      <div aria-hidden="true" className="absolute inset-0 ambient-emerald-bottom pointer-events-none z-[1]" />

      <div className="relative z-10 max-w-[1440px] mx-auto">
        {/* Closing Footer CTA Block */}
        <div className="max-w-4xl mb-14 sm:mb-28">
          <RevealText
            as="p"
            className="font-mono text-xs uppercase tracking-[0.22em] text-[#10B981] font-semibold mb-4"
          >
            Ready when you are
          </RevealText>
          <RevealText
            as="h2"
            fluidReveal={false}
            className="text-3xl sm:text-5xl lg:text-[3.5rem] font-extrabold leading-[1.06] tracking-tight text-[#F3F4F1] mb-8"
          >
            {SITE_CONFIG.copy.footerHeadline}
          </RevealText>

          <div className="flex flex-wrap items-center gap-3.5">
            <a
              href={SITE_CONFIG.linkedin}
              target="_blank"
              rel="noreferrer"
              data-cursor="LINKEDIN"
              aria-label={`Connect with ${SITE_CONFIG.name} on LinkedIn`}
              className="flash-btn inline-flex items-center gap-2.5 border border-[#F3F4F1]/55 bg-[#10B981] text-[#0B0F10] hover:bg-[#34D399] px-7 py-4 text-sm sm:text-base font-bold tracking-wide"
            >
              <Linkedin aria-hidden="true" className="w-4 h-4 shrink-0" />
              Connect on LinkedIn
              <ArrowUpRight aria-hidden="true" className="w-4 h-4" />
            </a>

            <a
              href={`mailto:${SITE_CONFIG.email}`}
              data-cursor="MAIL"
              className="flash-btn inline-flex items-center gap-2.5 border border-[#F3F4F1]/55 bg-[#10B981] text-[#0B0F10] hover:bg-[#34D399] px-7 py-4 text-sm sm:text-base font-bold tracking-wide"
            >
              <Mail className="w-4 h-4" />
              Email {SITE_CONFIG.name.split(" ")[0]}
              <ArrowUpRight className="w-4 h-4" />
            </a>

            <button
              type="button"
              onClick={handleCopyEmail}
              data-cursor="COPY"
              aria-label={copied ? "Email address copied" : `Copy ${SITE_CONFIG.email}`}
              className="flash-btn inline-flex min-w-0 max-w-full items-center gap-2.5 border border-[#F3F4F1]/25 bg-transparent text-[#F3F4F1] hover:border-[#10B981] px-6 py-4 text-sm sm:text-base font-semibold"
            >
              {copied ? (
                <>
                  <RevealText fluidTextColor="white" className="shrink-0 text-[#10B981]">
                    <Check className="w-4 h-4" />
                  </RevealText>
                  <RevealText fluidReveal={false}>Copied</RevealText>
                </>
              ) : (
                <>
                  <RevealText fluidTextColor="white" className="shrink-0 text-[#10B981]">
                    <Copy className="w-4 h-4" />
                  </RevealText>
                  <RevealText fluidReveal={false} className="min-w-0 break-all sm:break-normal">
                    {SITE_CONFIG.email}
                  </RevealText>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Multi-column Footer Navigation */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 py-12 border-t border-[#F3F4F1]/12 text-sm">
          <div className="space-y-3">
            <RevealText
              as="p"
              fluidTextColor="white"
              className="font-mono text-xs uppercase tracking-widest text-[#F3F4F1]/45"
            >
              Identity
            </RevealText>
            <p className="font-bold text-base text-[#F3F4F1]">{SITE_CONFIG.name}</p>
            <RevealText as="p" fluidTextColor="white" className="text-[#F3F4F1]/65 leading-relaxed">
              Data Analytics · QA & Testing
              <br />
              Applied AI · UI/Brand Design
            </RevealText>
          </div>

          <div className="space-y-2.5">
            <RevealText
              as="p"
              fluidTextColor="white"
              className="font-mono text-xs uppercase tracking-widest text-[#F3F4F1]/45"
            >
              Navigation
            </RevealText>
            <ul className="space-y-2">
              {[
                ["hero", "Top"],
                ["projects", "Selected Work"],
                ["capabilities", "Capabilities"],
                ["track-record", "Track Record"],
              ].map(([id, label]) => (
                <li key={id}>
                  <button
                    type="button"
                    onClick={() => onNavigateSection(id)}
                    className="text-[#F3F4F1]/75 hover:text-[#10B981] transition-colors"
                  >
                    <RevealText fluidTextColor="white">{label}</RevealText>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-2.5">
            <RevealText
              as="p"
              fluidTextColor="white"
              className="font-mono text-xs uppercase tracking-widest text-[#F3F4F1]/45"
            >
              Direct Contact
            </RevealText>
            <div className="space-y-2 text-[#F3F4F1]/75">
              <a
                href={`mailto:${SITE_CONFIG.email}`}
                className="flex items-center gap-2 hover:text-[#10B981] transition-colors break-all"
              >
                <RevealText fluidTextColor="white" className="shrink-0 text-[#10B981]">
                  <Mail className="w-3.5 h-3.5" />
                </RevealText>
                <RevealText fluidTextColor="white">{SITE_CONFIG.email}</RevealText>
              </a>
              <div className="flex items-center gap-2 text-[#F3F4F1]/60">
                <RevealText fluidTextColor="white" className="shrink-0 text-[#10B981]">
                  <MapPin className="w-3.5 h-3.5" />
                </RevealText>
                <RevealText fluidTextColor="white">{SITE_CONFIG.location}</RevealText>
              </div>
            </div>
          </div>

          <div className="space-y-2.5">
            <RevealText
              as="p"
              fluidTextColor="white"
              className="font-mono text-xs uppercase tracking-widest text-[#F3F4F1]/45"
            >
              Profiles
            </RevealText>
            <div className="flex flex-col gap-2">
              <a
                href={SITE_CONFIG.github}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-[#F3F4F1]/75 hover:text-[#10B981] transition-colors"
              >
                <Github aria-hidden="true" className="w-4 h-4 shrink-0" />
                <RevealText fluidTextColor="white" className="whitespace-nowrap">
                  GitHub (@{SITE_CONFIG.handle})
                </RevealText>
                <RevealText fluidTextColor="white" className="shrink-0">
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </RevealText>
              </a>
              <a
                href={SITE_CONFIG.linkedin}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-[#F3F4F1]/75 hover:text-[#10B981] transition-colors"
              >
                <Linkedin aria-hidden="true" className="w-4 h-4 shrink-0" />
                <RevealText fluidTextColor="white" className="whitespace-nowrap">
                  LinkedIn
                </RevealText>
                <RevealText fluidTextColor="white" className="shrink-0">
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </RevealText>
              </a>
            </div>
          </div>
        </div>

        {/* Full-Width Oversized Brand Wordmark (weflash.studio closing signature) */}
        <div className="pt-8 pb-6 border-t border-[#F3F4F1]/10">
          <KrysnaWordmark tone="dark" className="w-full h-auto" />
        </div>

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pt-4 font-mono text-[11px] uppercase tracking-wider text-[#F3F4F1]/45">
          <RevealText as="span" fluidTextColor="white">
            © {new Date().getFullYear()} {SITE_CONFIG.brand} · {SITE_CONFIG.name}
          </RevealText>
          <RevealText as="span" fluidTextColor="white">
            Kathmandu, Nepal · Built with Evidence
          </RevealText>
        </div>
      </div>
    </footer>
  );
}
