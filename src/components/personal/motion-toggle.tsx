"use client";

import { Pause, Play } from "@phosphor-icons/react";

import { setMotion, useMotionPaused, useMotionToggledOff } from "@/lib/motion-pref";

/**
 * The site-wide motion switch (WCAG 2.2.2, technique G186): one control that
 * stops every looping animation, the Tetris board, the sphere's spin, the
 * cube's coins and the tech marquee. Under the OS reduced-motion setting motion
 * is already off, so the control says so and stays disabled.
 */
export function MotionToggle({ className = "" }: { className?: string }) {
  const paused = useMotionPaused();
  const toggledOff = useMotionToggledOff();
  const byOs = paused && !toggledOff;
  const label = byOs ? "Motion is reduced by your system setting" : paused ? "Play animations" : "Pause animations";

  return (
    <button
      type="button"
      onClick={() => setMotion(toggledOff)}
      disabled={byOs}
      aria-pressed={paused}
      aria-label={label}
      title={label}
      className={`relative grid size-9 shrink-0 place-items-center rounded-full border border-line text-fg-muted transition-colors duration-200 before:absolute before:-inset-1 before:content-[''] hover:border-cobalt/50 hover:text-fg disabled:opacity-50 ${className}`}
    >
      {paused ? <Play size={14} weight="fill" /> : <Pause size={14} weight="fill" />}
    </button>
  );
}
