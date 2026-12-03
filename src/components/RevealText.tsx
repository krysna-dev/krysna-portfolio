import React from "react";

type RevealTag = "span" | "div" | "p" | "h2" | "h3" | "h4" | "blockquote";

interface RevealTextProps {
  as?: RevealTag;
  className?: string;
  fluidReveal?: boolean;
  fluidTextColor?: "white" | "dark";
  children: React.ReactNode;
}

/**
 * Renders accessible base text and, unless opted out, a pixel-locked aria-hidden
 * duplicate inside the exact same layout box (`position: absolute; inset: 0; font: inherit`).
 * At rest the duplicate is fully invisible; when fluid passes over it, the
 * viewport-synced fluid mask reveals the contrast-colour duplicate in-place.
 */
export function RevealText({
  as = "span",
  className = "",
  fluidReveal = true,
  fluidTextColor,
  children,
}: RevealTextProps) {
  const Tag = as;
  const inlineClass = as === "span" ? "inline-block" : "";
  const fluidTextClass = fluidTextColor ? `fluid-reveal-copy-${fluidTextColor}` : "";

  return (
    <Tag className={`fluid-reveal-host relative ${inlineClass} ${className}`}>
      {children}
      {fluidReveal && (
        <span
          aria-hidden="true"
          className={`fluid-reveal-copy ${fluidTextClass}`}
        >
          {children}
        </span>
      )}
    </Tag>
  );
}
