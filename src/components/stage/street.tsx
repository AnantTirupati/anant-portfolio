"use client";

import { useRef, useState } from "react";
import { Check, Plus } from "@phosphor-icons/react";

import { useMotionPaused } from "@/lib/motion-pref";

import { Shop } from "./art";
import { gsap, ScrollTrigger, useGSAP } from "./gsap";
import type { ToyProps } from "./scene";

/** LeadGen Pro: a website drawn as a shopfront. Each fault breaks a part of it. */

const GAPS = [
  { id: "mobile", label: "Breaks on phones" },
  { id: "seo", label: "No page titles" },
  { id: "https", label: "No HTTPS" },
  { id: "convert", label: "No way to book" },
] as const;
type Gap = (typeof GAPS)[number]["id"];

const BASE = 40;
const EACH = 15;

/** The whole shop as a function of its faults, so any state can be reached from any other. */
function wreck(on: Gap[], quick: boolean) {
  const d = quick ? 0 : 1;
  const has = (g: Gap) => on.includes(g);
  gsap.to(".shop-awning", {
    rotation: has("mobile") ? 13 : 0,
    y: has("mobile") ? 10 : 0,
    svgOrigin: "186 208",
    duration: d * (has("mobile") ? 1.3 : 0.6),
    ease: has("mobile") ? "elastic.out(1,0.35)" : "back.out(1.6)",
  });
  gsap.to(".shop-letter", {
    y: (i: number) => (has("seo") ? 372 + (i % 3) * 7 : 0),
    x: (i: number) => (has("seo") ? ((i * 37) % 23) - 11 : 0),
    rotation: (i: number) => (has("seo") ? ((i * 71) % 130) - 65 : 0),
    fill: has("seo") ? "#12162B" : "#FFD541",
    transformOrigin: "50% 60%",
    duration: d * (has("seo") ? 0.95 : 0.6),
    ease: has("seo") ? "bounce.out" : "back.out(1.4)",
    stagger: { each: d * 0.035, from: has("seo") ? "random" : "start" },
  });
  gsap.to(".shop-shutter", { scaleY: has("convert") ? 1 : 0.06, svgOrigin: "350 306", duration: d * 0.75, ease: has("convert") ? "bounce.out" : "power3.inOut" });
  gsap.to(".shop-door", { scaleX: has("https") ? 0.36 : 1, skewY: has("https") ? 9 : 0, svgOrigin: "558 308", duration: d * 0.9, ease: has("https") ? "elastic.out(1,0.5)" : "power3.inOut" });
  gsap.to(".shop-lock", {
    y: has("https") ? 82 : 0,
    x: has("https") ? 18 : 0,
    rotation: has("https") ? 58 : 0,
    transformOrigin: "50% 60%",
    duration: d * 0.7,
    ease: has("https") ? "bounce.out" : "back.out(1.6)",
  });
  gsap.to(".shop-shackle", { rotation: has("https") ? -48 : 0, svgOrigin: "708 446", duration: d * 0.4 });
}

export function StreetToy({ head, foot }: ToyProps) {
  const [on, setOn] = useState<Gap[]>(["mobile"]);
  const still = useMotionPaused();
  const art = useRef<HTMLDivElement>(null);
  const shown = useRef({ n: BASE + EACH });
  const score = BASE + on.length * EACH;
  const verdict = score >= 85 ? "Call them today." : score >= 55 ? "Worth an email." : "Nothing to sell them yet.";

  useGSAP(
    () => {
      wreck([], true);
      if (still) return;
      ScrollTrigger.create({
        trigger: art.current,
        start: "top 60%",
        once: true,
        onEnter: () => {
          gsap.from(".shop-pin", { y: -500, duration: 1, ease: "bounce.out", delay: 0.25 });
          gsap.from(".sr-far", { xPercent: 8, duration: 1.4, ease: "glide" });
          gsap.from(".shop-cat", { x: -220, duration: 1.6, ease: "power1.out" });
        },
      });
    },
    { scope: art, dependencies: [still], revertOnUpdate: true },
  );

  useGSAP(
    () => {
      wreck(on, still);
      gsap.to(".shop-pin", { scale: 0.62 + (score / 100) * 0.5, svgOrigin: "450 52", duration: still ? 0 : 0.8, ease: "elastic.out(1,0.5)" });
      gsap.to(".shop-tail", { rotation: 24, svgOrigin: "144 560", yoyo: true, repeat: 3, duration: still ? 0 : 0.18 });
      const label = art.current?.querySelector(".shop-score");
      gsap.to(shown.current, {
        n: score,
        duration: still ? 0 : 0.6,
        ease: "power2.out",
        onUpdate: () => {
          if (label) label.textContent = String(Math.round(shown.current.n));
        },
        overwrite: true,
      });
    },
    { scope: art, dependencies: [on, still] },
  );

  const toggle = (id: Gap) => setOn(on.includes(id) ? on.filter((x) => x !== id) : [...on, id]);

  return (
    <>
      <div className="st-copy">
        {head}
        <fieldset>
          <legend className="st-ask">Think of a website as a shop. Break this one, and it becomes a better lead.</legend>
          <div className="st-chips">
            {GAPS.map((g) => {
              const active = on.includes(g.id);
              return (
                <button key={g.id} type="button" aria-pressed={active} className="st-chip" onClick={() => toggle(g.id)}>
                  {active ? <Check size={16} weight="bold" aria-hidden /> : <Plus size={16} weight="bold" aria-hidden />}
                  {g.label}
                </button>
              );
            })}
          </div>
        </fieldset>
        <p className="st-answer" aria-live="polite">
          <span className="sr-only">Lead score {score} of 100. </span>
          {verdict}
        </p>
        {foot}
      </div>
      <div ref={art} className="st-art sr-stage">
        <svg className="sr-far" viewBox="0 0 1200 500" preserveAspectRatio="xMidYMax slice" aria-hidden>
          <path fill="#F5BE14" d="M0 210h130v-50h110v90h90V90h150v130h80v-60h160v110h70V60h140v150h90v-70h180v360H0z" />
          <path fill="#E9AE00" d="M30 250h30v44H30zm50 0h30v44H80zm90-50h34v44h-34zm200-60h32v44h-32zm56 0h32v44h-32zm-56 80h32v44h-32zm56 0h32v44h-32zm180-20h34v44h-34zm60 0h34v44h-34zm180-90h32v44h-32zm56 0h32v44h-32zm-56 80h32v44h-32zm56 0h32v44h-32zm190-10h34v44h-34zm62 0h34v44h-34z" />
        </svg>
        <div className="sr-road" aria-hidden />
        <Shop
          className="sr-shop"
          pin={
            <text className="shop-score" x="450" y="-74" textAnchor="middle" fontSize="70" fill="#12162B" style={{ fontFamily: "var(--font-anybody)", fontWeight: 850, fontStretch: "84%" }}>
              {BASE + EACH}
            </text>
          }
        />
      </div>
    </>
  );
}
