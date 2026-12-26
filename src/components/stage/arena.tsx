/* eslint-disable react-hooks/refs -- GSAP's contextSafe only wraps these handlers; the refs are read when they run, not during render. */
"use client";

import { useRef, useState } from "react";
import { HandWaving } from "@phosphor-icons/react";

import { motionPaused, useMotionPaused } from "@/lib/motion-pref";

import { Robot } from "./art";
import { gsap, ScrollTrigger, useGSAP } from "./gsap";
import type { ToyProps } from "./scene";

/** RoboRumble: a stadium with one seat per person at the real peak, 4,000. */

const PEAK = 4000;
const ROWS = 20;
const SHIRTS = ["#FFD541", "#FF9EDB", "#FFFFFF", "#F0601F", "#7CF3FF", "#46CC86"];

type Seat = { x: number; y: number; a: number; c: number };

function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/** Seats on the back and sides of an oval bowl, shuffled so it fills evenly. */
function plan(w: number, h: number) {
  const rand = seeded(11);
  const cx = w * 0.52;
  const cy = h * 0.72;
  const rx0 = w * 0.28;
  const ry0 = h * 0.16;
  const dx = (w * 0.17) / ROWS;
  const dy = (h * 0.15) / ROWS;
  const lift = (h * 0.24) / ROWS;
  const from = Math.PI * 0.95;
  const span = Math.PI * 1.1;
  const rows = Array.from({ length: ROWS }, (_, k) => ({ rx: rx0 + k * dx, ry: ry0 + k * dy, cy: cy - k * lift }));
  const weight = rows.reduce((s, r) => s + r.rx, 0);
  const seats: Seat[] = [];
  rows.forEach((r, k) => {
    const n = k === ROWS - 1 ? PEAK - seats.length : Math.round((PEAK * r.rx) / weight);
    for (let i = 0; i < n; i++) {
      const a = from + ((i + 0.5 + (rand() - 0.5) * 0.4) / n) * span;
      seats.push({ x: cx + Math.cos(a) * r.rx, y: r.cy + Math.sin(a) * r.ry, a: (a - from) / span, c: Math.floor(rand() * SHIRTS.length) });
    }
  });
  const order = seats.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  const rank = new Uint16Array(PEAK);
  order.forEach((seat, i) => (rank[seat] = i));
  return { cx, cy, rows, seats, rank, from, span, step: lift + dy, size: Math.max(1.5, w / 400) };
}

export function ArenaToy({ head, foot }: ToyProps) {
  const [people, setPeople] = useState(600);
  const still = useMotionPaused();
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  /** What GSAP animates; the canvas just draws it. */
  const live = useRef({ n: 0, wave: -0.4 });
  const draw = useRef<() => void>(() => {});
  const bout = useRef<gsap.core.Timeline | null>(null);

  const { contextSafe } = useGSAP(
    () => {
      const el = canvas.current;
      const ctx = el?.getContext("2d");
      if (!el || !ctx) return;
      let w = 0;
      let h = 0;
      let map: ReturnType<typeof plan> | null = null;

      const oval = (rx: number, ry: number, cy: number, fill: string) => {
        ctx.beginPath();
        ctx.ellipse(map!.cx, cy, rx, ry, 0, 0, Math.PI * 2);
        ctx.fillStyle = fill;
        ctx.fill();
      };

      draw.current = () => {
        if (!map) return;
        ctx.clearRect(0, 0, w, h);
        const { rows, seats, rank, size, step } = map;
        const out = rows[ROWS - 1];
        // The bowl, back wall to pit.
        const wide = out.rx + 22;
        oval(wide, out.ry + 20, out.cy - 4, "#0A1C6B");
        oval(wide, out.ry * 0.86, map.cy + h * 0.02, "#0A1C6B");
        ctx.fillRect(map.cx - wide, out.cy - 4, wide * 2, map.cy + h * 0.02 - out.cy + 4);
        for (let k = ROWS - 1; k >= 0; k -= 1) oval(rows[k].rx + 8, rows[k].ry + 6, rows[k].cy + 4, k % 2 ? "#1B33A8" : "#152990");
        oval(rows[0].rx - 4, rows[0].ry - 2, map.cy + 8, "#070B22");
        oval(rows[0].rx - 14, rows[0].ry - 8, map.cy + 4, "#2B3AE7");
        ctx.save();
        ctx.strokeStyle = "#7CF3FF";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(map.cx, map.cy + 4, rows[0].rx * 0.62, rows[0].ry * 0.56, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
        // The people: shirts by colour, then every head.
        const { n, wave } = live.current;
        const jump = (s: Seat) => {
          const d = Math.abs(s.a - wave);
          return d < 0.14 ? Math.cos((d / 0.14) * (Math.PI / 2)) * step * 1.5 : 0;
        };
        for (let c = 0; c < SHIRTS.length; c++) {
          ctx.beginPath();
          for (let i = 0; i < seats.length; i++) {
            const s = seats[i];
            if (s.c !== c || rank[i] >= n) continue;
            const pop = Math.min(1, (n - rank[i]) / 60);
            const y = s.y - jump(s) + (1 - pop) * step;
            ctx.rect(s.x - size, y, size * 2, step * 0.8 * pop);
          }
          ctx.fillStyle = SHIRTS[c];
          ctx.fill();
        }
        ctx.beginPath();
        for (let i = 0; i < seats.length; i++) {
          if (rank[i] >= n) continue;
          const s = seats[i];
          const pop = Math.min(1, (n - rank[i]) / 60);
          const y = s.y - jump(s) + (1 - pop) * step - size * 0.5;
          ctx.moveTo(s.x + size * 0.95, y);
          ctx.arc(s.x, y, size * 0.95 * pop, 0, Math.PI * 2);
        }
        ctx.fillStyle = "#4A2413";
        ctx.fill();
      };

      const ro = new ResizeObserver(() => {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        w = el.clientWidth;
        h = el.clientHeight;
        if (!w || !h) return;
        el.width = Math.round(w * dpr);
        el.height = Math.round(h * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        map = plan(w, h);
        draw.current();
      });
      ro.observe(el);
      return () => ro.disconnect();
    },
    { scope: root },
  );

  const fight = contextSafe((hard: boolean) => {
    if (motionPaused() || bout.current?.isActive()) return;
    const reach = hard ? 46 : 20;
    bout.current = gsap
      .timeline({ defaults: { ease: "power2.inOut" } })
      .to(".ar-left .bot-body", { x: -10, rotation: -4, transformOrigin: "50% 100%", duration: 0.22 })
      .to(".ar-right .bot-body", { x: -10, rotation: -4, transformOrigin: "50% 100%", duration: 0.22 }, 0)
      .to(".bot-arm", { rotation: -34, svgOrigin: "178 130", duration: 0.22 }, 0)
      .to(".bot-body", { x: reach, rotation: 5, duration: 0.16, ease: "power4.in" })
      .to(".bot-arm", { rotation: 42, svgOrigin: "178 130", duration: 0.16, ease: "power4.in" }, "<")
      .fromTo(".ar-spark path", { scale: 0, autoAlpha: 1, transformOrigin: "50% 50%" }, { scale: hard ? 1.5 : 0.9, duration: 0.22, stagger: 0.03, ease: "power3.out" })
      .to(".ar-spark path", { autoAlpha: 0, duration: 0.2 })
      .to(".bot-head", { rotation: 9, svgOrigin: "120 100", yoyo: true, repeat: 3, duration: 0.07 }, "<-0.2")
      .to(".bot-body", { x: 0, rotation: 0, duration: 0.5, ease: "back.out(1.8)" }, "<0.1")
      .to(".bot-arm", { rotation: 0, svgOrigin: "178 130", duration: 0.5, ease: "back.out(1.8)" }, "<");
  });

  const seat = contextSafe((n: number, duration = 0.9) => {
    gsap.to(live.current, { n, duration: motionPaused() ? 0 : duration, ease: "power2.out", overwrite: "auto", onUpdate: () => draw.current() });
    gsap.to(".ar-beam", { opacity: gsap.utils.clamp(0, 0.34, ((n - 1200) / 2800) * 0.34), duration: motionPaused() ? 0 : 0.6 });
  });

  useGSAP(
    () => {
      if (still) {
        live.current.n = people;
        draw.current();
        return;
      }
      ScrollTrigger.create({
        trigger: root.current,
        start: "top 60%",
        once: true,
        onEnter: () => {
          seat(people, 1.8);
          gsap.from(".ar-left", { xPercent: -160, duration: 1.1, ease: "back.out(1.2)" });
          gsap.from(".ar-right", { xPercent: 160, duration: 1.1, ease: "back.out(1.2)" });
          gsap.from(".ar-board", { yPercent: -160, duration: 1, ease: "bounce.out", delay: 0.2 });
          gsap.delayedCall(1.3, () => fight(false));
        },
      });
    },
    { scope: root, dependencies: [still], revertOnUpdate: true },
  );

  const change = (n: number) => {
    setPeople(n);
    seat(n, 0.5);
  };
  const wave = contextSafe(() => {
    if (motionPaused()) return;
    gsap.fromTo(
      live.current,
      { wave: -0.2 },
      { wave: 1.2, duration: 1.9, ease: "none", repeat: 1, onUpdate: () => draw.current(), overwrite: false },
    );
    fight(true);
  });

  const full = people >= PEAK;
  return (
    <>
      <div className="st-copy">
        {head}
        <label className="st-ask" htmlFor="crowd">
          Drag to let people in. Every seat is one person.
        </label>
        <input
          id="crowd"
          type="range"
          min={50}
          max={PEAK}
          step={50}
          value={people}
          onChange={(e) => change(Number(e.target.value))}
          onPointerUp={() => fight(full)}
          aria-valuetext={`${people} people online at once`}
          className="st-range"
          style={{ "--fill": `${((people - 50) / (PEAK - 50)) * 100}%` } as React.CSSProperties}
        />
        <p className="st-answer" aria-live="polite">
          {full ? "Full house. That was the real peak: 4,000+ people online together." : "The real peak is at the far end."}
        </p>
        <button type="button" className="st-chip st-solo" onClick={wave} disabled={still}>
          <HandWaving size={18} weight="bold" aria-hidden /> {still ? "Wave needs motion on" : "Start a wave"}
        </button>
        {foot}
      </div>
      <div ref={root} className="st-art ar-stage">
        <canvas ref={canvas} aria-hidden />
        <svg className="ar-beams" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
          <path className="ar-beam" d="M8 0h4l44 82H26z" fill="#fff" opacity="0" />
          <path className="ar-beam" d="M88 0h4L78 82H48z" fill="#fff" opacity="0" />
        </svg>
        <output htmlFor="crowd" className="ar-board">
          <strong>{people.toLocaleString("en-IN")}</strong>
          <span>online at once</span>
        </output>
        <div className="ar-left">
          <Robot />
        </div>
        <div className="ar-right">
          <Robot body="#46CC86" trim="#F0601F" />
        </div>
        <svg className="ar-spark" viewBox="-60 -60 120 120" aria-hidden overflow="visible">
          <path fill="#FFD541" d="M0-58l12 34 34-16-16 34 30 14-36 8 8 38-26-24-24 28 2-38-38-4 30-18-22-34 34 14z" style={{ opacity: 0 }} />
          <path fill="#fff" d="M0-30l7 18 18-8-9 18 16 7-19 4 4 20-13-12-13 14 1-20-19-2 15-9-11-18 18 7z" style={{ opacity: 0 }} />
        </svg>
      </div>
    </>
  );
}
