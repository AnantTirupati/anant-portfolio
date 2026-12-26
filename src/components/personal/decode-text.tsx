"use client";

import { useEffect, useRef, useState } from "react";

import { useDrawGate } from "./reveal";

/**
 * The "decode" verb: the intro's ASCII decode as a reusable piece. Characters
 * scramble, then resolve left to right into the real text. ≤ 600 ms in total,
 * once, when the text comes into view after the intro. Static under reduced
 * motion or with the site's motion toggle off. The real text is always in the
 * accessible name, so screen readers never hear the scramble.
 */

export const DECODE_POOL = "#$%&*+-/<=>?@[]^_{}~|01ABXZ";

export function scrambleChar(seed: number) {
  const x = Math.sin(seed * 12.9898) * 43758.5453;
  return DECODE_POOL[Math.floor((x - Math.floor(x)) * DECODE_POOL.length)];
}

export function DecodeText({
  text,
  className = "",
  delay = 0,
  duration = 560,
}: {
  text: string;
  className?: string;
  delay?: number;
  /** Milliseconds for the whole line. */
  duration?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const { play, instant } = useDrawGate(ref);
  const [shown, setShown] = useState<string | null>(null);

  useEffect(() => {
    if (!play || instant) return;
    let raf = 0;
    let start = 0;
    const tick = (now: number) => {
      if (!start) start = now + delay * 1000;
      const t = (now - start) / duration;
      if (t < 0) {
        setShown(text.replace(/\S/g, (_, i) => scrambleChar(i + Math.floor(now / 50))));
      } else if (t >= 1) {
        setShown(null);
        return;
      } else {
        const solved = Math.floor(t * text.length);
        const frame = Math.floor(now / 45);
        setShown(
          text
            .split("")
            .map((c, i) => (i < solved || c === " " ? c : scrambleChar(i * 7 + frame)))
            .join(""),
        );
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [play, instant, text, delay, duration]);

  // The real text is rendered until it plays (no JS, no motion: it simply reads).
  // An invisible copy reserves the width so the scramble never reflows the line.
  const visible = play && !instant && shown !== null ? shown : text;

  return (
    <span ref={ref} className={`inline-grid ${className}`}>
      <span className="sr-only">{text}</span>
      <span aria-hidden className="invisible col-start-1 row-start-1">
        {text}
      </span>
      <span aria-hidden className="col-start-1 row-start-1">
        {visible}
      </span>
    </span>
  );
}
