import React from "react";
import { ProjectItem } from "@/data/portfolio";
import { RevealText } from "./RevealText";

interface Props {
  type: ProjectItem["visualType"];
}

/**
 * Clean diagram/wireframe visual placeholders rendered in disciplined #0B0F10, #F3F4F1, and #10B981.
 * Easy to swap out later when real project screenshots are added.
 */
export function ProjectVisualPlaceholder({ type }: Props) {
  switch (type) {
    case "retail-eda":
      return (
        <div className="w-full h-full bg-[#0B0F10] text-[#F3F4F1] p-4 flex flex-col justify-between font-mono text-[10px]">
          <div className="flex items-center justify-between text-[#F3F4F1]/55">
            <RevealText fluidReveal={false}>RETAIL_COHORT_DIAGNOSTICS.R</RevealText>
            <span className="text-[#10B981]">$402.0M</span>
          </div>
          <div className="space-y-2.5 my-auto py-2">
            <div>
              <div className="flex justify-between mb-1">
                <span>Premium Tier Satisfaction</span>
                <span className="text-[#10B981]">72.6%</span>
              </div>
              <div className="h-2 bg-[#F3F4F1]/10 rounded-sm overflow-hidden">
                <div className="h-full w-[72.6%] bg-[#10B981]" />
              </div>
            </div>
            <div>
              <div className="flex justify-between mb-1">
                <span>Regular Tier Satisfaction</span>
                <RevealText fluidReveal={false} className="text-[#F3F4F1]/75">60.8%</RevealText>
              </div>
              <div className="h-2 bg-[#F3F4F1]/10 rounded-sm overflow-hidden">
                <div className="h-full w-[60.8%] bg-[#F3F4F1]/75" />
              </div>
            </div>
            <div>
              <div className="flex justify-between mb-1">
                <span>Debit Card Satisfaction</span>
                <RevealText fluidReveal={false} className="text-[#F3F4F1]/55">60.1%</RevealText>
              </div>
              <div className="h-2 bg-[#F3F4F1]/10 rounded-sm overflow-hidden">
                <div className="h-full w-[60.1%] bg-[#F3F4F1]/45" />
              </div>
            </div>
          </div>
          <div className="flex justify-between border-t border-[#F3F4F1]/10 pt-2">
            <RevealText fluidReveal={false} className="text-[#F3F4F1]/50">293,905 VERIFIED</RevealText>
            <RevealText fluidReveal={false} className="text-[#F3F4F1]/50">86,485 CUSTOMERS</RevealText>
          </div>
        </div>
      );

    case "qa-matrix":
      return (
        <div className="w-full h-full bg-[#0B0F10] text-[#F3F4F1] p-4 flex flex-col justify-between font-mono text-[10px]">
          <div className="flex items-center justify-between">
            <RevealText fluidReveal={false} className="text-[#F3F4F1]/55">SAUCEDEMO_QA_SUITE</RevealText>
            <span className="px-1.5 py-0.5 bg-[#F3F4F1] text-[#0B0F10] font-bold">NO-GO</span>
          </div>
          <div className="grid grid-cols-6 gap-1.5 my-auto py-2">
            {Array.from({ length: 18 }).map((_, i) => {
              const failed = i === 3 || i === 8 || i === 12 || i === 15;
              return (
                <div
                  key={i}
                  className={`h-5 rounded-sm flex items-center justify-center text-[9px] font-bold ${
                    failed
                      ? "border border-[#F3F4F1]/60 text-[#F3F4F1]"
                      : "bg-[#10B981]/20 border border-[#10B981]/50 text-[#10B981]"
                  }`}
                >
                  {failed ? "FAIL" : "PASS"}
                </div>
              );
            })}
          </div>
          <div className="flex justify-between border-t border-[#F3F4F1]/10 pt-2">
            <RevealText fluidReveal={false} className="text-[#F3F4F1]/65">28 / 36 PASSED (77.8%)</RevealText>
            <span className="text-[#10B981]">9 BUGS LOGGED</span>
          </div>
        </div>
      );

    case "nba-efficiency":
      return (
        <div className="w-full h-full bg-[#0B0F10] text-[#F3F4F1] p-4 flex flex-col justify-between font-mono text-[10px]">
          <div className="flex items-center justify-between text-[#F3F4F1]/55">
            <RevealText fluidReveal={false}>NBA_2025_26_ROTATION.PY</RevealText>
            <span className="text-[#10B981]">N = 350</span>
          </div>
          <div className="relative h-24 border-l border-b border-[#F3F4F1]/25 my-auto flex items-end justify-between px-2 pt-3 gap-1.5">
            {[38, 55, 44, 72, 61, 88, 79, 94, 67, 83].map((h, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-1 h-full justify-end">
                <div
                  className={`w-full rounded-t-sm ${i >= 6 ? "bg-[#10B981]" : "bg-[#F3F4F1]/35"}`}
                  style={{ height: `${h}%` }}
                />
              </div>
            ))}
          </div>
          <div className="flex justify-between border-t border-[#F3F4F1]/10 pt-2">
            <RevealText fluidReveal={false} className="text-[#F3F4F1]/55">PPM · AST/TO · TS%</RevealText>
            <RevealText fluidReveal={false} className="text-[#F3F4F1]/55">PANDAS + MATPLOTLIB</RevealText>
          </div>
        </div>
      );

    case "atithi-qr":
      return (
        <div className="w-full h-full bg-[#0B0F10] text-[#F3F4F1] p-4 flex items-center justify-between gap-4 font-mono text-[10px]">
          <div className="w-24 h-full rounded-lg border border-[#F3F4F1]/20 p-2.5 flex flex-col justify-between bg-[#F3F4F1]/[0.03]">
            <div className="text-[9px] text-[#10B981] font-bold">TABLE #04</div>
            <div className="grid grid-cols-3 gap-1 p-1.5 border border-[#F3F4F1]/20 rounded">
              {Array.from({ length: 9 }).map((_, idx) => (
                <div
                  key={idx}
                  className={`aspect-square ${idx % 2 === 0 ? "bg-[#F3F4F1]" : "bg-[#10B981]"}`}
                />
              ))}
            </div>
            <RevealText fluidReveal={false} className="text-[8px] text-[#F3F4F1]/60 text-center">SCAN → ORDER</RevealText>
          </div>
          <div className="flex-1 h-full flex flex-col justify-between py-1">
            <div className="space-y-1.5">
              <div className="h-2.5 w-3/4 bg-[#F3F4F1]/25 rounded-sm" />
              <div className="h-2 w-1/2 bg-[#F3F4F1]/15 rounded-sm" />
            </div>
            <div className="space-y-1.5">
              <div className="flex justify-between items-center border border-[#F3F4F1]/15 rounded px-2 py-1.5">
                <span>Menu Item</span>
                <span className="text-[#10B981]">+ ADD</span>
              </div>
              <div className="flex justify-between items-center bg-[#10B981] text-[#0B0F10] font-bold rounded px-2 py-1.5">
                <span>Send to Kitchen</span>
                <span>→</span>
              </div>
            </div>
          </div>
        </div>
      );

    case "social-tracker":
      return (
        <div className="w-full h-full bg-[#0B0F10] text-[#F3F4F1] p-4 flex flex-col justify-between font-mono text-[10px]">
          <div className="flex items-center justify-between text-[#F3F4F1]/55">
            <RevealText fluidReveal={false}>U19_CAMPAIGN_SHEET</RevealText>
            <span className="text-[#10B981]">3 PLATFORMS</span>
          </div>
          <div className="border border-[#F3F4F1]/15 rounded overflow-hidden my-auto">
            <div className="grid grid-cols-3 bg-[#F3F4F1]/10 px-2.5 py-1.5 text-[9px] font-bold">
              <span>FORMULA</span>
              <span>METRIC</span>
              <span className="text-right">STATUS</span>
            </div>
            {[
              ["XLOOKUP", "Reach", "SYNCED"],
              ["SUMIFS", "Eng. Rate", "AUTO"],
              ["PIVOT", "MoM Growth", "LIVE"],
            ].map(([f, m, s]) => (
              <div
                key={f}
                className="grid grid-cols-3 px-2.5 py-1.5 border-t border-[#F3F4F1]/10 text-[9px]"
              >
                <RevealText fluidReveal={false} className="text-[#F3F4F1]/75">{f}</RevealText>
                <span>{m}</span>
                <span className="text-right text-[#10B981]">{s}</span>
              </div>
            ))}
          </div>
          <RevealText fluidReveal={false} as="div" className="text-[#F3F4F1]/50">GOOGLE SHEETS AUTOMATION</RevealText>
        </div>
      );

    case "campusmate":
      return (
        <div className="w-full h-full bg-[#0B0F10] text-[#F3F4F1] p-4 flex flex-col justify-between font-mono text-[10px]">
          <div className="flex items-center justify-between text-[#F3F4F1]/55">
            <RevealText fluidReveal={false}>CAMPUSMATE.APP</RevealText>
            <span className="text-[#10B981]">5 MODULES</span>
          </div>
          <div className="grid grid-cols-2 gap-2 my-auto py-1">
            {["Directories", "Mentors", "Profiles", "Events & Resources"].map((mod, idx) => (
              <div
                key={mod}
                className="rounded border border-[#F3F4F1]/15 bg-[#F3F4F1]/[0.03] px-2.5 py-2.5 flex items-center justify-between"
              >
                <span className="truncate">{mod}</span>
                {idx === 0 ? (
                  <span className="text-[#10B981]">0{idx + 1}</span>
                ) : (
                  <RevealText fluidReveal={false} className="text-[#F3F4F1]/40">
                    0{idx + 1}
                  </RevealText>
                )}
              </div>
            ))}
          </div>
          <div className="flex justify-between border-t border-[#F3F4F1]/10 pt-2">
            <RevealText fluidReveal={false} className="text-[#F3F4F1]/50">SEMANTIC HTML + CSS + JS</RevealText>
            <RevealText fluidReveal={false} className="text-[#F3F4F1]/50">STUDENT UX</RevealText>
          </div>
        </div>
      );
  }
}
