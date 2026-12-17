import React from "react";
import Image from "next/image";

interface MarkProps {
  /** "dark" = shown on a dark background, "light" = shown on a light background */
  tone?: "dark" | "light";
  alt?: string;
  priority?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * K monogram, using the optimized WebP variant of the supplied white artwork.
 * On light backgrounds the same artwork is tinted charcoal with a CSS filter.
 */
export function KMonogram({
  tone = "dark",
  alt = "KRYSNA K monogram",
  priority = false,
  className = "w-10 h-auto",
  style,
}: MarkProps) {
  return (
    <Image
      src="/brand/logo.webp"
      alt={alt}
      width={336}
      height={333}
      priority={priority}
      className={`block select-none object-contain ${className}`}
      style={{
        ...(tone === "light" ? { filter: "brightness(0) opacity(0.94)" } : null),
        ...style,
      }}
    />
  );
}

/**
 * KRYSNA wordmark, using optimized WebP variants of the supplied artwork.
 * On dark backgrounds the ink is swapped to off-white (emerald triangle untouched) via a light variant.
 */
export function KrysnaWordmark({
  tone = "dark",
  alt = "KRYSNA wordmark",
  priority = false,
  className = "h-5 w-auto",
  style,
}: MarkProps) {
  return (
    <Image
      src={tone === "dark" ? "/brand/krysna-wordmark-light.webp" : "/brand/krysna-wordmark.webp"}
      alt={alt}
      width={2800}
      height={527}
      priority={priority}
      className={`block select-none object-contain ${className}`}
      style={style}
    />
  );
}
