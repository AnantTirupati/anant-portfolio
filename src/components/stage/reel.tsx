"use client";

import { useRef } from "react";

import { featuredProjects } from "@/lib/projects";
import { useMotionPaused } from "@/lib/motion-pref";

import { gsap, ScrollTrigger, useGSAP } from "./gsap";
import { More } from "./more";
import { Opening } from "./opening";
import { Scene } from "./scene";

/**
 * The opening and the four scenes, stacked. On screens tall and wide enough
 * each one sticks while the next slides over it (CSS sticky, native scrolling).
 */
export function Reel() {
  const root = useRef<HTMLDivElement>(null);
  const still = useMotionPaused();

  useGSAP(
    () => {
      if (still) return;
      const marks = gsap.utils.toArray<HTMLElement>(".st-mark");
      const mm = gsap.matchMedia();
      mm.add("(min-width: 1000px) and (min-height: 660px)", () => {
        marks.forEach((mark) => {
          const next = mark.nextElementSibling;
          const prev = mark.previousElementSibling?.querySelector(".st-inner");
          const at = { trigger: mark, start: "top bottom", end: "top top", scrub: true };
          if (prev) gsap.fromTo(prev, { scale: 1, y: 0 }, { scale: 0.93, y: -70, transformOrigin: "50% 40%", ease: "none", scrollTrigger: at });
          const lip = next?.querySelector(":scope > .st-lip");
          if (lip) gsap.set(lip, { visibility: "visible" });
          if (lip) gsap.fromTo(lip, { scaleY: 0, transformOrigin: "50% 100%" }, { keyframes: { scaleY: [0, 1, 0.8, 0], easeEach: "none" }, ease: "none", scrollTrigger: at });
        });
      });
      // Faces change every measurement once they load.
      document.fonts?.ready.then(() => ScrollTrigger.refresh());
      return () => mm.revert();
    },
    { scope: root, dependencies: [still], revertOnUpdate: true },
  );

  // A stuck scene can be hidden under later ones. If the keyboard lands in it, bring it back.
  const onFocus = (e: React.FocusEvent) => {
    const el = e.target as HTMLElement;
    const scene = el.closest<HTMLElement>(".st-scene");
    const mark = scene?.previousElementSibling as HTMLElement | null;
    if (!scene || !mark || !el.matches(":focus-visible") || getComputedStyle(scene).position !== "sticky") return;
    if (Math.abs(mark.getBoundingClientRect().top) > window.innerHeight * 0.3) mark.scrollIntoView({ behavior: "instant" });
  };

  return (
    <div ref={root} className="st-reel" onFocus={onFocus}>
      <Opening />
      {featuredProjects.map((p) => (
        <SceneWithMark key={p.slug} slug={p.slug}>
          <Scene project={p} />
        </SceneWithMark>
      ))}
      <SceneWithMark slug="more">
        <More />
      </SceneWithMark>
    </div>
  );
}

function SceneWithMark({ slug, children }: { slug: string; children: React.ReactNode }) {
  return (
    <>
      <div id={slug} className="st-mark" />
      {children}
    </>
  );
}
