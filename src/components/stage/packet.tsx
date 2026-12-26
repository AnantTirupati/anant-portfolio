/* eslint-disable react-hooks/refs -- GSAP's contextSafe only wraps these handlers; the refs are read when they run, not during render. */
"use client";

import { useRef, useState } from "react";
import { ArrowsClockwise, Check, Plus, Warning, X } from "@phosphor-icons/react";

import { useMotionPaused } from "@/lib/motion-pref";

import { BoxFront } from "./art";
import { gsap, ScrollTrigger, useGSAP } from "./gsap";
import type { ToyProps } from "./scene";

/** NutriSafe: a carton you turn over. A scan line reads the back against your profile. */

type Verdict = "safe" | "caution" | "harmful";
const RANK: Record<Verdict, number> = { safe: 0, caution: 1, harmful: 2 };

const PROFILES = [
  { id: "peanut", label: "Peanut allergy", reason: "a peanut allergy" },
  { id: "coeliac", label: "Coeliac disease", reason: "coeliac disease" },
  { id: "lactose", label: "Lactose intolerance", reason: "lactose intolerance" },
  { id: "diabetes", label: "Diabetes", reason: "diabetes" },
  { id: "bp", label: "High blood pressure", reason: "high blood pressure" },
] as const;
type ProfileId = (typeof PROFILES)[number]["id"];

const INGREDIENTS: { name: string; against: Partial<Record<ProfileId, Verdict>> }[] = [
  { name: "Wheat flour", against: { coeliac: "harmful" } },
  { name: "Peanuts", against: { peanut: "harmful" } },
  { name: "Sugar", against: { diabetes: "caution" } },
  { name: "Milk solids", against: { lactose: "caution" } },
  { name: "Salt", against: { bp: "caution" } },
  { name: "Cardamom", against: {} },
];

const BACK = -200; // resting angle that shows the back with a sliver of side

function judge(on: ProfileId[]) {
  const rows = INGREDIENTS.map((ing) => {
    let verdict: Verdict = "safe";
    let why = "";
    for (const p of PROFILES) {
      const v = on.includes(p.id) ? ing.against[p.id] : undefined;
      if (v && RANK[v] > RANK[verdict]) {
        verdict = v;
        why = p.reason;
      }
    }
    return { name: ing.name, verdict, why };
  });
  return { rows, worst: rows.reduce((a, b) => (RANK[b.verdict] > RANK[a.verdict] ? b : a)) };
}

export function PacketToy({ head, foot }: ToyProps) {
  const [on, setOn] = useState<ProfileId[]>(["peanut"]);
  const still = useMotionPaused();
  const art = useRef<HTMLDivElement>(null);
  const angle = useRef({ y: BACK, x: 6 });
  const drag = useRef<{ x: number; y: number; ay: number; ax: number; vx: number; t: number } | null>(null);
  const { rows, worst } = judge(on);

  const answer =
    worst.verdict === "harmful"
      ? `Leave it on the shelf. ${worst.name}: harmful with ${worst.why}.`
      : worst.verdict === "caution"
        ? `Go easy. ${worst.name}: take care with ${worst.why}.`
        : "Fine for you. Nothing here clashes with your profile.";

  const { contextSafe } = useGSAP({ scope: art });

  const turnTo = contextSafe((y: number, x = 6, duration = 1.1, ease = "glide") => {
    gsap.killTweensOf(angle.current);
    gsap.to(angle.current, {
      y,
      x,
      duration: still ? 0 : duration,
      ease,
      onUpdate: () => gsap.set(".pk-box", { rotationY: angle.current.y, rotationX: angle.current.x }),
    });
  });

  const scan = contextSafe(() => {
    if (still) return;
    gsap
      .timeline({ defaults: { overwrite: "auto" } })
      .fromTo(".pk-beam", { yPercent: -100, top: "0%", autoAlpha: 1 }, { top: "100%", duration: 0.9, ease: "power1.inOut" })
      .to(".pk-beam", { autoAlpha: 0, duration: 0.15 })
      .fromTo(".pk-mark", { scale: 0 }, { scale: 1, duration: 0.45, ease: "back.out(2.4)", stagger: 0.085 }, 0.22)
      .fromTo(".pk-stamp", { scale: 2.4, autoAlpha: 0, rotation: 14 }, { scale: 1, autoAlpha: 1, rotation: -7, duration: 0.4, ease: "power4.in" }, 0.82)
      .fromTo(".pk-shake", { y: 0 }, { keyframes: { y: [0, 7, -3, 0] }, duration: 0.28 }, 1.2);
  });

  // Arrive front first, swing round to the label, scan it.
  useGSAP(
    () => {
      gsap.set(".pk-box", { rotation: 0, rotationY: BACK, rotationX: 6 });
      if (still) return;
      ScrollTrigger.create({
        trigger: art.current,
        start: "top 65%",
        once: true,
        onEnter: () => {
          angle.current = { y: 24, x: -10 };
          gsap.from(".pk-shake", { yPercent: 60, duration: 1.1, ease: "glide" });
          turnTo(BACK, 6, 1.7, "power3.inOut");
          gsap.delayedCall(1.35, scan);
        },
      });
    },
    { scope: art, dependencies: [still], revertOnUpdate: true },
  );

  // Every change of profile brings the label round and reads it again.
  useGSAP(
    () => {
      if (!art.current?.dataset.used) return;
      turnTo(Math.round((angle.current.y - BACK) / 360) * 360 + BACK, 6, 0.7);
      scan();
    },
    { dependencies: [on] },
  );

  const toggle = (id: ProfileId) => {
    if (art.current) art.current.dataset.used = "1";
    setOn(on.includes(id) ? on.filter((x) => x !== id) : [...on, id]);
  };

  const down = (e: React.PointerEvent) => {
    if (e.button) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    gsap.killTweensOf(angle.current);
    drag.current = { x: e.clientX, y: e.clientY, ay: angle.current.y, ax: angle.current.x, vx: 0, t: e.timeStamp };
  };
  const move = contextSafe((e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const y = d.ay + (e.clientX - d.x) * 0.5;
    const x = gsap.utils.clamp(-28, 28, d.ax - (e.clientY - d.y) * 0.18);
    d.vx = (y - angle.current.y) / Math.max(8, e.timeStamp - d.t);
    d.t = e.timeStamp;
    angle.current.y = y;
    angle.current.x = x;
    gsap.set(".pk-box", { rotationY: y, rotationX: x });
  });
  const up = () => {
    const d = drag.current;
    drag.current = null;
    if (!d) return;
    // Throw it, then settle on the nearest readable face.
    const thrown = angle.current.y + d.vx * 260;
    const half = Math.round((thrown - (BACK + 180)) / 180);
    turnTo(BACK + 180 + half * 180, 6, 1.2);
  };

  return (
    <>
      <div className="st-copy">
        {head}
        <fieldset>
          <legend className="st-ask">Tell the box what you can’t eat. It reads its own label.</legend>
          <div className="st-chips">
            {PROFILES.map((p) => {
              const active = on.includes(p.id);
              return (
                <button key={p.id} type="button" aria-pressed={active} className="st-chip" onClick={() => toggle(p.id)}>
                  {active ? <Check size={16} weight="bold" aria-hidden /> : <Plus size={16} weight="bold" aria-hidden />}
                  {p.label}
                </button>
              );
            })}
          </div>
        </fieldset>
        <p className="st-answer" aria-live="polite">
          {answer}
        </p>
        {foot}
      </div>
      <div ref={art} className="st-art pk-stage">
        <div className="pk-glow" aria-hidden />
        <div className="pk-shake">
          <div className="pk-box" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
            <div className="pk-face pk-front">
              <BoxFront />
            </div>
            <div className="pk-face pk-back">
              <p className="pk-title">Ingredients</p>
              <ul>
                {rows.map((r) => (
                  <li key={r.name} data-verdict={r.verdict}>
                    <span>{r.name}</span>
                    <span className="pk-mark">
                      {r.verdict === "safe" ? <Check weight="bold" aria-hidden /> : r.verdict === "caution" ? <Warning weight="bold" aria-hidden /> : <X weight="bold" aria-hidden />}
                      <span className="sr-only">{r.verdict}</span>
                    </span>
                  </li>
                ))}
              </ul>
              <div className="pk-code" aria-hidden />
              <p className="pk-stamp" data-verdict={worst.verdict} aria-hidden>
                {worst.verdict === "harmful" ? "Not for you" : worst.verdict === "caution" ? "Go easy" : "Good to eat"}
              </p>
              <span className="pk-beam" aria-hidden />
            </div>
            <div className="pk-face pk-side pk-left" aria-hidden>
              <span>MASALA PEANUT</span>
            </div>
            <div className="pk-face pk-side pk-right" aria-hidden>
              <span>MASALA PEANUT</span>
            </div>
            <div className="pk-face pk-cap pk-top" aria-hidden />
            <div className="pk-face pk-cap pk-bottom" aria-hidden />
          </div>
        </div>
        <button type="button" className="st-turn" onClick={() => turnTo(angle.current.y + 180, 6, 1.1)}>
          <ArrowsClockwise size={20} weight="bold" aria-hidden /> Turn it over
        </button>
      </div>
    </>
  );
}
