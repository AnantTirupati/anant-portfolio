"use client";

import { useEffect, useState, type RefObject } from "react";
import { useInView } from "motion/react";
import { useMotionPaused } from "@/lib/motion-pref";

/**
 * Hand-drawn bits should start drawing when the visitor can actually see them:
 * on screen, and not while the intro overlay still covers the page.
 */

export const INTRO_DONE_EVENT = "intro:done";

/** True once the intro overlay has gone, or straight away on pages without one. */
export function useIntroDone() {
  const [done, setDone] = useState(false);
  useEffect(() => {
    const root = document.documentElement;
    if (root.dataset.introDone === "1" || !document.getElementById("intro-overlay")) {
      setDone(true);
      return;
    }
    const on = () => setDone(true);
    window.addEventListener(INTRO_DONE_EVENT, on, { once: true });
    return () => window.removeEventListener(INTRO_DONE_EVENT, on);
  }, []);
  return done;
}

/**
 * Whether a hand-drawn element should play now: in view (once) and after the
 * intro. `instant` is true under reduced motion or with the site's motion
 * toggle off: show the final state, no drawing.
 */
export function useDrawGate(ref: RefObject<Element | null>, margin = "0px 0px -12% 0px") {
  const inView = useInView(ref, { once: true, margin: margin as `${number}px` });
  const introDone = useIntroDone();
  const still = useMotionPaused(); // OS reduced motion or the site's motion toggle
  return { play: still || (inView && introDone), instant: still };
}
