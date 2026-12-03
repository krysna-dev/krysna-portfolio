/* eslint-disable @next/next/no-img-element */
import React from "react";

interface MarkProps {
  /** "dark" = shown on a dark background, "light" = shown on a light background */
  tone?: "dark" | "light";
  className?: string;
  style?: React.CSSProperties;
}

/**
 * K monogram — the supplied Assets/logo.png (white artwork), trimmed of its transparent padding.
 * On light backgrounds the same PNG is tinted charcoal with a CSS filter.
 */
export function KMonogram({ tone = "dark", className = "w-10 h-auto", style }: MarkProps) {
  return (
    <img
      src="/brand/logo.png"
      alt="KRYSNA K monogram"
      width={1586}
      height={1559}
      decoding="async"
      draggable={false}
      className={`block select-none object-contain ${className}`}
      style={{
        ...(tone === "light" ? { filter: "brightness(0) opacity(0.94)" } : null),
        ...style,
      }}
    />
  );
}

/**
 * KRYSNA wordmark — the supplied Assets/Brand Mark.png (near-black ink + emerald triangle), trimmed.
 * On dark backgrounds the ink is swapped to off-white (emerald triangle untouched) via a light variant.
 */
export function KrysnaWordmark({ tone = "dark", className = "h-5 w-auto", style }: MarkProps) {
  return (
    <img
      src={tone === "dark" ? "/brand/krysna-wordmark-light.png" : "/brand/krysna-wordmark.png"}
      alt="KRYSNA"
      width={1980}
      height={278}
      decoding="async"
      draggable={false}
      className={`block select-none object-contain ${className}`}
      style={style}
    />
  );
}
