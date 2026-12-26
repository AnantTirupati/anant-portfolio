/* eslint-disable react-hooks/refs -- GSAP's contextSafe only wraps these handlers; the refs are read when they run, not during render. */
"use client";

import { useRef, useState } from "react";
import { ArrowDown, ArrowUp, Play } from "@phosphor-icons/react";

import { motionPaused, useMotionPaused } from "@/lib/motion-pref";

import { SlideArt } from "./art";
import { gsap, ScrollTrigger, useGSAP } from "./gsap";
import type { ToyProps } from "./scene";

/** AI PPT Maker: an outline on the left, a hand of real slides that obeys it. */

type Slide = { id: string; text: string; kind: "title" | "chart" | "list" | "photo" };

const FIRST: Slide[] = [
  { id: "a", text: "Why cities need trees", kind: "title" },
  { id: "b", text: "Shade cools a street", kind: "chart" },
  { id: "c", text: "Three places to plant", kind: "list" },
  { id: "d", text: "One street, before and after", kind: "photo" },
];

/** Where each place in the fan sits, in units of the card's own em. */
const FAN = [
  { x: -11.5, y: -8, r: -8 },
  { x: 10.5, y: -9.5, r: 5 },
  { x: -10, y: 7.5, r: -4 },
  { x: 12, y: 8.5, r: 7 },
];

export function DeckToy({ head, foot }: ToyProps) {
  const [slides, setSlides] = useState(FIRST);
  const [showing, setShowing] = useState(false);
  const still = useMotionPaused();
  const art = useRef<HTMLDivElement>(null);
  const held = useRef<{ id: string; x: number; y: number; cx: number; cy: number } | null>(null);

  const { contextSafe } = useGSAP({ scope: art });
  const card = (id: string) => art.current?.querySelector<HTMLElement>(`[data-card="${id}"]`) ?? null;
  const em = () => parseFloat(getComputedStyle(art.current?.querySelector(".dk-card") ?? document.body).fontSize);

  const settle = contextSafe((list: Slide[], duration = 0.8) => {
    const u = em();
    list.forEach((s, i) => {
      gsap.to(card(s.id), {
        x: FAN[i].x * u,
        y: FAN[i].y * u,
        rotation: FAN[i].r,
        scale: 1,
        zIndex: i + 1,
        duration: motionPaused() ? 0 : duration,
        ease: "back.out(1.3)",
        overwrite: true,
      });
    });
  });

  useGSAP(
    () => {
      const place = () => settle(slides, 0);
      place();
      window.addEventListener("resize", place);
      if (!still) {
        ScrollTrigger.create({
          trigger: art.current,
          start: "top 60%",
          once: true,
          onEnter: () => {
            // Dealt from one pile, then each picture assembles itself.
            gsap.set(".dk-card", { x: 0, y: () => em() * 40, rotation: 30, scale: 0.8 });
            slides.forEach((s, i) => gsap.delayedCall(i * 0.12, () => settle(slides.slice(0, i + 1), 0.9)));
            gsap.from(".art-bar", { scaleY: 0, transformOrigin: "50% 100%", duration: 0.7, stagger: 0.09, delay: 0.7, ease: "back.out(1.7)" });
            gsap.from(".art-grow", { scale: 0, transformOrigin: "50% 100%", duration: 1.1, delay: 0.5, ease: "elastic.out(1,0.6)" });
            gsap.from(".art-line", { x: -60, opacity: 0, duration: 0.5, stagger: 0.12, delay: 0.8 });
          },
        });
      }
      return () => window.removeEventListener("resize", place);
    },
    { scope: art, dependencies: [still], revertOnUpdate: true },
  );

  const order = (next: Slide[]) => {
    setSlides(next);
    settle(next);
  };
  const move = (i: number, d: -1 | 1) => {
    const next = [...slides];
    [next[i], next[i + d]] = [next[i + d], next[i]];
    order(next);
  };

  /* Drag a card onto another place in the fan to reorder the outline. */
  const grab = contextSafe((e: React.PointerEvent<HTMLElement>, id: string) => {
    if (e.button || showing) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const el = e.currentTarget;
    held.current = { id, x: e.clientX, y: e.clientY, cx: Number(gsap.getProperty(el, "x")), cy: Number(gsap.getProperty(el, "y")) };
    gsap.to(el, { scale: 1.07, rotation: 0, zIndex: 20, duration: 0.25, overwrite: true });
  });
  const carry = contextSafe((e: React.PointerEvent<HTMLElement>) => {
    const h = held.current;
    if (h) gsap.set(e.currentTarget, { x: h.cx + e.clientX - h.x, y: h.cy + e.clientY - h.y });
  });
  const drop = (e: React.PointerEvent<HTMLElement>) => {
    const h = held.current;
    held.current = null;
    if (!h) return;
    const u = em();
    const x = Number(gsap.getProperty(e.currentTarget, "x")) / u;
    const y = Number(gsap.getProperty(e.currentTarget, "y")) / u;
    let best = 0;
    FAN.forEach((f, i) => {
      if (Math.hypot(f.x - x, f.y - y) < Math.hypot(FAN[best].x - x, FAN[best].y - y)) best = i;
    });
    const rest = slides.filter((s) => s.id !== h.id);
    rest.splice(best, 0, slides.find((s) => s.id === h.id)!);
    order(rest);
  };

  /* Square the pile, then show each slide in turn, once. */
  const present = contextSafe(() => {
    setShowing(true);
    const u = em();
    const tl = gsap.timeline({
      onComplete: () => {
        settle(slides);
        setShowing(false);
      },
    });
    tl.to(".dk-card", { x: 0, y: 0, rotation: 0, scale: 0.9, duration: 0.5, ease: "glide", overwrite: true });
    slides.forEach((s, i) => {
      tl.set(card(s.id), { zIndex: 10 + i })
        .fromTo(card(s.id), { x: u * 30, rotation: 8 }, { x: 0, rotation: 0, scale: 1.45, duration: 0.55, ease: "glide" })
        .to({}, { duration: 0.75 });
    });
  });

  return (
    <>
      <div className="st-copy">
        {head}
        <p className="st-ask">Rewrite a line, or drag a slide. Outline and deck stay in step.</p>
        <ol className="dk-outline">
          {slides.map((s, i) => (
            <li key={s.id}>
              <input
                value={s.text}
                maxLength={34}
                aria-label={`Slide ${i + 1} heading`}
                onChange={(e) => setSlides(slides.map((x) => (x.id === s.id ? { ...x, text: e.target.value } : x)))}
                onFocus={() => !motionPaused() && !showing && gsap.fromTo(card(s.id), { scale: 1 }, { scale: 1.08, duration: 0.18, yoyo: true, repeat: 1 })}
              />
              <button type="button" disabled={i === 0 || showing} onClick={() => move(i, -1)} aria-label={`Move slide ${i + 1} up`}>
                <ArrowUp size={16} weight="bold" aria-hidden />
              </button>
              <button type="button" disabled={i === slides.length - 1 || showing} onClick={() => move(i, 1)} aria-label={`Move slide ${i + 1} down`}>
                <ArrowDown size={16} weight="bold" aria-hidden />
              </button>
            </li>
          ))}
        </ol>
        {!still && (
          <button type="button" className="st-chip st-solo" onClick={present} disabled={showing}>
            <Play size={16} weight="fill" aria-hidden /> {showing ? "Presenting" : "Present it"}
          </button>
        )}
        {foot}
      </div>
      <div ref={art} className="st-art dk-stage">
        <ul aria-label="Slides made from the outline">
          {/* Fixed DOM order: position comes from the outline, so cards travel instead of jumping. */}
          {FIRST.map(({ id, kind }) => (
            <li
              key={id}
              data-card={id}
              data-kind={kind}
              className="dk-card"
              onPointerDown={(e) => grab(e, id)}
              onPointerMove={carry}
              onPointerUp={drop}
              onPointerCancel={drop}
            >
              <SlideArt kind={kind} />
              <span>{slides.find((s) => s.id === id)?.text || "Untitled"}</span>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
