"use client";

import React from "react";
import { RotateCcw, Square } from "lucide-react";
import { RevealText } from "./RevealText";

interface FlashTourBarProps {
  status: "idle" | "running" | "finished";
  progress: number;
  currentLabel: string;
  onStop: () => void;
  onRestart: () => void;
  onDismiss: () => void;
}

export function FlashTourBar({
  status,
  progress,
  currentLabel,
  onStop,
  onRestart,
  onDismiss,
}: FlashTourBarProps) {
  if (status === "idle") return null;

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[60] w-[calc(100%-2rem)] max-w-md">
      {status === "running" ? (
        <div className="bg-[#0B0F10]/92 backdrop-blur-md border border-[#F3F4F1]/20 text-[#F3F4F1] rounded-full px-4 py-2.5 shadow-2xl flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <span className="w-2 h-2 rounded-full bg-[#10B981] animate-pulse shrink-0" />
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-wider text-[#F3F4F1]/80 mb-1">
                <RevealText fluidTextColor="white" className="truncate">
                  {currentLabel}
                </RevealText>
                <RevealText fluidTextColor="white">
                  {Math.round(progress * 100)}%
                </RevealText>
              </div>
              <div className="h-1 w-full bg-[#F3F4F1]/15 rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#10B981] transition-[width] duration-100"
                  style={{ width: `${Math.round(progress * 100)}%` }}
                />
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onStop}
            className="flash-btn shrink-0 inline-flex items-center gap-1.5 border border-[#0B0F10]/30 bg-[#F3F4F1] text-[#0B0F10] hover:bg-[#10B981] px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider"
          >
            <Square className="w-3 h-3 fill-current" />
            Stop Tour
          </button>
        </div>
      ) : (
        <div className="bg-[#0B0F10]/95 backdrop-blur-md border border-[#10B981]/50 text-[#F3F4F1] rounded-2xl px-5 py-3.5 shadow-2xl flex items-center justify-between gap-4">
          <RevealText as="p" fluidTextColor="white" className="text-xs sm:text-sm font-medium text-[#F3F4F1]/90">
            Too fast? Scroll through at your own pace.
          </RevealText>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onRestart}
              className="flash-btn inline-flex items-center gap-1.5 border border-[#F3F4F1]/55 bg-[#10B981] text-[#0B0F10] px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Replay
            </button>
            <button
              type="button"
              onClick={onDismiss}
              className="text-xs font-mono uppercase text-[#F3F4F1]/60 hover:text-[#F3F4F1] px-2 py-1"
            >
              <RevealText fluidTextColor="white">Close</RevealText>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
