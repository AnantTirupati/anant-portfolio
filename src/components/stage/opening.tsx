"use client";

import { useRef } from "react";

import { INTRO_DONE_EVENT } from "@/components/personal/reveal";
import { useMotionPaused } from "@/lib/motion-pref";
import { site } from "@/lib/site";
import { NAME_LINE } from "@/remotion/script-glyphs";

import { BoxFront, Robot, Shop, SlideArt } from "./art";
import { gsap, SplitText, useGSAP } from "./gsap";

const THINGS = [
  { href: "#nutrisafe", name: "NutriSafe", cls: "op-box", art: <BoxFront /> },
  { href: "#roborumble", name: "RoboRumble 3.0", cls: "op-bot", art: <Robot /> },
  {
    href: "#ai-ppt-maker",
    name: "AI PPT Maker",
    cls: "op-deck",
    art: (
      <>
        <SlideArt kind="photo" />
        <SlideArt kind="chart" />
        <SlideArt kind="title" />
      </>
    ),
  },
  { href: "#leadgen-pro", name: "LeadGen Pro", cls: "op-shop", art: <Shop /> },
];

/** The opening: his signature signs itself in, and four products drop into place. */
export function Opening() {
  const root = useRef<HTMLElement>(null);
  const still = useMotionPaused();

  useGSAP(
    (_ctx, contextSafe) => {
      const el = root.current;
      if (still || !el || !contextSafe) return;
      const split = SplitText.create(".op-title", { type: "lines", mask: "lines" });
      const tl = gsap
        .timeline({ paused: true, defaults: { ease: "glide" } })
        .from(".op-sign path", { strokeDashoffset: 1, duration: 0.55, stagger: 0.055, ease: "power1.inOut" }, 0)
        .from(".op-sign path", { fillOpacity: 0, duration: 0.3, stagger: 0.055 }, 0.4)
        .from(split.lines, { yPercent: 110, duration: 0.9, stagger: 0.09 }, 0.5)
        .from(".op-say", { autoAlpha: 0, y: 24, duration: 0.8 }, 0.75)
        .from(".op-thing", { yPercent: 130, rotation: (i: number) => [-24, 14, -18, 10][i], duration: 1.15, stagger: 0.1, ease: "back.out(1.25)" }, 0.45);

      const play = () => tl.play();
      if (document.documentElement.dataset.introDone === "1" || !document.getElementById("intro-overlay")) play();
      else window.addEventListener(INTRO_DONE_EVENT, play, { once: true });

      // The objects lean away from the pointer at different depths.
      const depth = [26, 44, 34, 16];
      const lean = gsap.utils.toArray<HTMLElement>(".op-thing > span").map((n, i) => ({
        x: gsap.quickTo(n, "x", { duration: 0.9, ease: "power3" }),
        r: gsap.quickTo(n, "rotation", { duration: 0.9, ease: "power3" }),
        d: depth[i],
      }));
      const onMove = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return;
        const k = e.clientX / window.innerWidth - 0.5;
        lean.forEach((l) => {
          l.x(-k * l.d);
          l.r(k * l.d * 0.12);
        });
      };
      el.addEventListener("pointermove", onMove);

      // One hop when you reach for something.
      const hop = contextSafe((e: Event) => {
        const art = (e.currentTarget as HTMLElement).querySelector("span");
        gsap.fromTo(art, { y: 0 }, { keyframes: { y: [0, -34, 0, -8, 0] }, duration: 0.7, ease: "power1.inOut" });
      });
      const links = gsap.utils.toArray<HTMLElement>(".op-thing");
      links.forEach((l) => l.addEventListener("pointerenter", hop));

      // Leaving: the signature slides one way, the objects sink at their own pace.
      const out = gsap.timeline({ scrollTrigger: { trigger: document.getElementById("nutrisafe"), start: "top bottom", end: "top top", scrub: true } });
      out.to(".op-sign", { skewX: -12, yPercent: -10, transformOrigin: "0% 100%", ease: "none" }, 0).to(".op-things", { y: 60, ease: "none" }, 0);

      return () => {
        window.removeEventListener(INTRO_DONE_EVENT, play);
        el.removeEventListener("pointermove", onMove);
        links.forEach((l) => l.removeEventListener("pointerenter", hop));
        split.revert();
      };
    },
    { scope: root, dependencies: [still], revertOnUpdate: true },
  );

  return (
    <section ref={root} className="op" aria-labelledby="hero-title">
      <svg className="op-sign" viewBox={NAME_LINE.viewBox} role="img" aria-label={site.name}>
        {NAME_LINE.glyphs.map((g, i) => (
          <path key={i} d={g.d} pathLength={1} strokeDasharray="1" fill="currentColor" stroke="currentColor" strokeWidth="2.4" />
        ))}
      </svg>
      <div className="op-words">
        <h1 id="hero-title" className="op-title">
          I build products. <br />
          Try four of them here.
        </h1>
        <p className="op-say">
          I’m Anant, a full-stack and AI developer and computer science student. These are small working models of things I
          shipped. The data is made up; the products are real and live.
        </p>
      </div>
      <nav className="op-things" aria-label="Pick a product to try">
        {THINGS.map((t) => (
          <a key={t.href} href={t.href} className={`op-thing ${t.cls}`}>
            <span>{t.art}</span>
            <strong>{t.name}</strong>
          </a>
        ))}
      </nav>
    </section>
  );
}
