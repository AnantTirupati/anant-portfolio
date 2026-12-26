"use client";

import { useRef } from "react";
import { motion } from "motion/react";

import { NAME_LINE } from "@/remotion/script-glyphs";
import { useDrawGate } from "./reveal";

/**
 * Anant's signature: the same script outlines the intro writes, drawn letter by
 * letter (outline first, then ink) the first time it comes into view.
 */
export function Signature({
  className = "",
  delay = 0,
  label = "Anant Tirupati",
}: {
  className?: string;
  delay?: number;
  label?: string;
}) {
  const ref = useRef<SVGSVGElement>(null);
  const { play, instant } = useDrawGate(ref);
  const step = 0.07;
  return (
    <svg
      ref={ref}
      role="img"
      aria-label={label}
      viewBox={NAME_LINE.viewBox}
      className={`overflow-visible text-cobalt-hi ${className}`}
    >
      {NAME_LINE.glyphs.map((g, i) => {
        const d0 = delay + i * step;
        return (
          <motion.path
            key={i}
            d={g.d}
            stroke="currentColor"
            strokeWidth={2.2}
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="currentColor"
            initial={false}
            animate={{ pathLength: play ? 1 : 0, fillOpacity: play ? 1 : 0, opacity: play ? 1 : 0 }}
            transition={
              instant
                ? { duration: 0 }
                : {
                    pathLength: { duration: 0.45, delay: d0, ease: [0.45, 0, 0.25, 1] },
                    fillOpacity: { duration: 0.3, delay: d0 + 0.35 },
                    opacity: { duration: 0.01, delay: d0 },
                  }
            }
          />
        );
      })}
    </svg>
  );
}
