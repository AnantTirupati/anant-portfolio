"use client";

import { useRef } from "react";

import { gsap, useGSAP } from "@/components/stage/gsap";
import { useMotionPaused } from "@/lib/motion-pref";

import { Film } from "./film";

/**
 * Picks up where the home page's camera stopped: the footage starts full screen,
 * then settles into its frame while the words arrive beside it.
 */
export function Landing({ slug, name, children }: { slug: string; name: string; children: React.ReactNode }) {
  const root = useRef<HTMLElement>(null);
  const still = useMotionPaused();
  useGSAP(
    () => {
      const frame = root.current?.querySelector<HTMLElement>(".dk-frame");
      if (still || !frame || scrollY > 40) return;
      const r = frame.getBoundingClientRect();
      const scale = Math.max(innerWidth / r.width, innerHeight / r.height);
      gsap.from(frame, {
        x: innerWidth / 2 - (r.left + r.width / 2),
        y: innerHeight / 2 - (r.top + r.height / 2),
        scale,
        duration: 1.25,
        ease: "glide",
        clearProps: "transform",
      });
      gsap.from(".dk-spill", { autoAlpha: 0, duration: 1.2, delay: 0.7 });
      gsap.from("[data-line]", { y: 26, autoAlpha: 0, duration: 0.8, stagger: 0.08, delay: 0.55, ease: "glide" });
    },
    { scope: root, dependencies: [still] },
  );
  return (
    <header ref={root} className="dk-case">
      <div className="dk-words">{children}</div>
      <div className="dk-frame">
        <span className="dk-spill" style={{ backgroundImage: `url(/reel/glow/${slug}.webp)` }} aria-hidden />
        <Film slug={slug} alt={`${name} home page`} eager />
      </div>
    </header>
  );
}
