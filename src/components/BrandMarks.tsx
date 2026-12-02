import React from "react";

interface MarkProps {
  tone?: "dark" | "light";
  className?: string;
}

/**
 * Devanagari-inspired sharp K monogram enclosed in a segmented circle,
 * matched to the uploaded brand emblem.
 * - tone="dark" renders light strokes (#F3F4F1) for dark charcoal backgrounds.
 * - tone="light" renders charcoal strokes (#0B0F10) for off-white backgrounds.
 */
export function KMonogram({ tone = "dark", className = "w-10 h-10" }: MarkProps) {
  const fg = tone === "dark" ? "#F3F4F1" : "#0B0F10";

  return (
    <svg
      viewBox="0 0 400 400"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="KRYSNA K Monogram"
      role="img"
    >
      {/* Segmented outer circular ring with clean gaps around top bar & bottom-right needle */}
      <path
        d="M 105 56 A 164 164 0 0 1 304 59"
        stroke={fg}
        strokeWidth="12"
        strokeLinecap="butt"
      />
      <path
        d="M 342 132 A 164 164 0 0 1 331 304"
        stroke={fg}
        strokeWidth="12"
        strokeLinecap="butt"
      />
      <path
        d="M 294 338 A 164 164 0 0 1 56 126"
        stroke={fg}
        strokeWidth="12"
        strokeLinecap="butt"
      />

      {/* Top horizontal shirorekha bar (left & center) + vertical stem tapering to sharp foot */}
      <path
        d="M 60 92 H 196 V 326 L 222 362 L 160 314 V 114 H 82 L 60 92 Z"
        fill={fg}
      />

      {/* Devanagari-inspired left curved loop with sharp inner cutout */}
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M 164 188 C 138 148 92 146 72 174 C 54 198 62 232 96 266 L 164 318 V 292 L 106 244 C 86 226 84 202 98 188 C 114 172 142 178 164 206 V 188 Z"
        fill={fg}
      />

      {/* Inner teardrop accent on the left Devanagari curve */}
      <path
        d="M 150 212 C 126 206 112 222 122 246 C 128 260 142 272 150 278 V 212 Z"
        fill={fg}
      />

      {/* Right top bar + upper K arm */}
      <path
        d="M 232 92 H 344 L 322 114 H 286 L 210 214 L 194 194 L 256 114 H 232 V 92 Z"
        fill={fg}
      />

      {/* Stepped lower-right K leg piercing through bottom-right ring */}
      <path
        d="M 196 196 L 284 276 V 314 L 348 368 L 258 310 V 274 L 190 212 L 196 196 Z"
        fill={fg}
      />
    </svg>
  );
}

/**
 * Geometric KRYSNA wordmark with the signature emerald green triangle inside the "A",
 * matched to the uploaded brand wordmark.
 */
export function KrysnaWordmark({ tone = "dark", className = "h-7 w-auto" }: MarkProps) {
  const fg = tone === "dark" ? "#F3F4F1" : "#0B0F10";
  const emerald = "#10B981";

  return (
    <svg
      viewBox="0 0 880 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="KRYSNA"
      role="img"
    >
      {/* K */}
      <path d="M 12 14 H 32 V 106 H 12 V 14 Z" fill={fg} />
      <path d="M 46 60 L 98 14 H 124 L 68 62 L 124 106 H 96 L 46 60 Z" fill={fg} />

      {/* R (sliced geometric bar + bowl + kick leg) */}
      <path
        d="M 142 14 H 214 C 234 14 246 25 246 42 C 246 57 236 67 218 69 L 252 106 H 224 L 188 68 H 164 V 50 H 210 C 220 50 226 47 226 41 C 226 35 220 32 210 32 H 142 V 14 Z"
        fill={fg}
      />
      <path d="M 142 68 H 164 V 106 H 142 V 68 Z" fill={fg} />

      {/* Y */}
      <path
        d="M 264 14 H 288 L 314 54 L 340 14 H 364 L 324 72 V 106 H 304 V 72 L 264 14 Z"
        fill={fg}
      />

      {/* S */}
      <path
        d="M 384 14 H 468 V 32 H 404 C 398 32 394 35 394 41 C 394 47 398 50 406 50 H 446 C 464 50 474 60 474 78 C 474 96 462 106 444 106 H 374 V 88 H 442 C 450 88 454 84 454 78 C 454 72 450 68 442 68 H 404 C 386 68 374 58 374 41 C 374 24 384 14 384 14 Z"
        fill={fg}
      />

      {/* N */}
      <path
        d="M 502 14 H 524 L 578 78 V 14 H 598 V 106 H 576 L 522 42 V 106 H 502 V 14 Z"
        fill={fg}
      />

      {/* A outer chevron */}
      <path
        d="M 692 14 H 712 L 776 106 H 752 L 702 34 L 652 106 H 628 L 692 14 Z"
        fill={fg}
      />
      {/* Signature Emerald Green Triangle inside A */}
      <path d="M 702 58 L 732 106 H 672 L 702 58 Z" fill={emerald} />
    </svg>
  );
}
