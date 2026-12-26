"use client";

import { useRef, type CSSProperties, type ReactNode } from "react";
import { motion } from "motion/react";

import { useDrawGate } from "./reveal";

/**
 * The hand-annotated layer: handwritten notes, drawn arrows and underlines in
 * the intro's script face. Everything writes itself on the first time it is
 * seen (after the intro), and is static under reduced motion.
 */

const WRITE_EASE = [0.65, 0, 0.35, 1] as const;

/* ----------------------------------------------------------------- note */

type ScribbleProps = {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  /** Degrees. Handwriting is never quite level. */
  rotate?: number;
  delay?: number;
  /** Seconds to write the whole note. */
  duration?: number;
};

/** A handwritten note that writes itself on left to right. */
export function Scribble({ children, className = "", style, rotate = -4, delay = 0, duration = 0.9 }: ScribbleProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const { play, instant } = useDrawGate(ref);
  return (
    <motion.span
      ref={ref}
      className={`pointer-events-none inline-block font-script leading-none whitespace-nowrap text-cobalt-hi select-none ${className}`}
      style={{ rotate: `${rotate}deg`, ...style }}
      initial={false}
      animate={{ clipPath: play ? "inset(-20% -6% -30% -6%)" : "inset(-20% 106% -30% -6%)" }}
      transition={instant ? { duration: 0 } : { duration, delay, ease: WRITE_EASE }}
    >
      {children}
    </motion.span>
  );
}

/* ---------------------------------------------------------------- arrow */

/**
 * Hand-drawn arrows in a 120x80 box. Each points from its start toward the
 * bottom-left; flip and rotate place them.
 */
const ARROWS = {
  swoop: {
    body: "M114 8 C 92 4, 62 12, 46 32 C 34 47, 26 60, 12 70",
    head: "M12 70 L 27 67 M12 70 L 15 55",
  },
  loop: {
    body: "M114 10 C 84 6, 70 30, 84 40 C 98 50, 104 26, 80 22 C 56 18, 34 44, 14 68",
    head: "M14 68 L 28 64 M14 68 L 17 53",
  },
  straight: {
    body: "M112 12 C 90 26, 60 44, 14 66",
    head: "M14 66 L 29 66 M14 66 L 22 53",
  },
} as const;

type ArrowProps = {
  variant?: keyof typeof ARROWS;
  className?: string;
  style?: CSSProperties;
  flip?: boolean;
  rotate?: number;
  delay?: number;
  strokeWidth?: number;
};

export function DrawnArrow({ variant = "swoop", className = "", style, flip, rotate = 0, delay = 0, strokeWidth = 2.4 }: ArrowProps) {
  const ref = useRef<SVGSVGElement>(null);
  const { play, instant } = useDrawGate(ref);
  const a = ARROWS[variant];
  const t = (d: number, dur: number) => (instant ? { duration: 0 } : { duration: dur, delay: delay + d, ease: WRITE_EASE });
  return (
    <svg
      ref={ref}
      aria-hidden
      viewBox="0 0 120 80"
      fill="none"
      className={`pointer-events-none overflow-visible text-cobalt-hi ${className}`}
      style={{ transform: `${flip ? "scaleX(-1) " : ""}rotate(${rotate}deg)`, ...style }}
    >
      <motion.path
        d={a.body}
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={false}
        animate={{ pathLength: play ? 1 : 0, opacity: play ? 1 : 0 }}
        transition={{ pathLength: t(0, 0.7), opacity: t(0, 0.05) }}
      />
      <motion.path
        d={a.head}
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={false}
        animate={{ pathLength: play ? 1 : 0, opacity: play ? 1 : 0 }}
        transition={{ pathLength: t(0.62, 0.25), opacity: t(0.62, 0.05) }}
      />
    </svg>
  );
}

/* ------------------------------------------------------------ underline */

const UNDERLINES = {
  swash: "M3 13 C 42 7, 96 16, 140 9 C 168 5, 190 8, 197 11",
  double: "M4 9 C 60 4, 130 12, 196 7 M 14 16 C 70 12, 120 18, 186 14",
  circle: "M 30 4 C 90 -4, 196 2, 196 14 C 196 26, 100 30, 34 26 C -4 23, -2 6, 46 2",
} as const;

type MarkProps = {
  children: ReactNode;
  variant?: keyof typeof UNDERLINES;
  className?: string;
  delay?: number;
  color?: string;
};

/** Wraps words with a hand-drawn underline (or loose circle) that draws in. */
export function DrawnMark({ children, variant = "swash", className = "", delay = 0, color = "var(--color-cobalt)" }: MarkProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const { play, instant } = useDrawGate(ref);
  const isCircle = variant === "circle";
  return (
    <span ref={ref} className={`relative inline-block whitespace-nowrap ${className}`}>
      <span className="relative z-10">{children}</span>
      <svg
        aria-hidden
        viewBox={isCircle ? "-4 -6 206 40" : "0 0 200 20"}
        preserveAspectRatio="none"
        fill="none"
        className={
          isCircle
            ? "pointer-events-none absolute -inset-x-[10%] -inset-y-[18%] z-0 h-[136%] w-[120%] overflow-visible"
            : "pointer-events-none absolute -bottom-[0.18em] left-[-2%] z-0 h-[0.32em] w-[104%] overflow-visible"
        }
      >
        <motion.path
          d={UNDERLINES[variant]}
          stroke={color}
          strokeWidth={isCircle ? 2.2 : 3.2}
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
          initial={false}
          animate={{ pathLength: play ? 1 : 0, opacity: play ? 1 : 0 }}
          transition={
            instant
              ? { duration: 0 }
              : { pathLength: { duration: 0.75, delay, ease: WRITE_EASE }, opacity: { duration: 0.05, delay } }
          }
        />
      </svg>
    </span>
  );
}
