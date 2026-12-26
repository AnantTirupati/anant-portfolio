"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { motion } from "motion/react";
import { ArrowDownRight, ArrowUpRight } from "@phosphor-icons/react";

import { featuredProjects, projects } from "@/lib/projects";
import { site } from "@/lib/site";
import { BLUEPRINT_GROUND } from "./blueprint";
import { useDrawGate } from "./reveal";
import { DrawnArrow, Scribble } from "./scribble";
import { Signature } from "./signature";
import { StickyNotes } from "./sticky-notes";

/**
 * The hero as an engineering drawing: sheet 01 of the portfolio. Cobalt is
 * blueprint blue, and the site's idea is "plan it, then ship it", so the first
 * screen is the plan: ruled edges, registration marks, a title block, his name
 * drafted at full scale. Outline type is the sketch; filled type is what
 * shipped. The title block keeps the facts and the four projects on screen one.
 *
 * Motion (once, after the intro, ≤ 1 s each): the frame rules itself, the first
 * line of the name fills in behind a cobalt seam, the title block cells settle.
 * Under reduced motion or with motion off everything is simply there.
 */

const EASE = [0.22, 1, 0.36, 1] as const;
const peak = projects.find((p) => p.slug === "roborumble")?.headline;

/* --------------------------------------------------------------- pieces */

/** Ruled edge with ticks every 8px, longer every 80px, numbered every 160px. */
function Ruler({ axis }: { axis: "x" | "y" }) {
  const x = axis === "x";
  const ticks = `repeating-linear-gradient(${x ? "90deg" : "180deg"}, rgb(147 166 255 / 0.35) 0 1px, transparent 1px 8px)`;
  const major = `repeating-linear-gradient(${x ? "90deg" : "180deg"}, rgb(147 166 255 / 0.55) 0 1px, transparent 1px 80px)`;
  return (
    <div
      aria-hidden
      className={`pointer-events-none absolute overflow-hidden ${x ? "inset-x-0 top-0 h-4" : "inset-y-0 left-0 hidden w-4 ipad:block"}`}
    >
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: `${major}, ${ticks}`,
          backgroundSize: x ? "100% 9px, 100% 4px" : "9px 100%, 4px 100%",
          backgroundRepeat: "no-repeat",
        }}
      />
      {Array.from({ length: 16 }, (_, i) => (
        <span
          key={i}
          className="absolute font-mono text-[8px] leading-none text-fg-dim"
          style={x ? { left: i * 160 + 3, top: 7 } : { top: i * 160 + 3, left: 7, writingMode: "vertical-rl" }}
        >
          {i * 160}
        </span>
      ))}
    </div>
  );
}

/** A registration mark: circle and cross, at each corner of the sheet. */
function RegMark({ className }: { className: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className={`pointer-events-none absolute size-6 text-cobalt-hi/60 ${className}`}>
      <circle cx="12" cy="12" r="6" fill="none" stroke="currentColor" strokeWidth="1" />
      <path d="M12 0v24M0 12h24" stroke="currentColor" strokeWidth="1" />
    </svg>
  );
}

/** A drafting dimension line: |←—— label ——→| */
function Dimension({ label, className = "" }: { label: string; className?: string }) {
  return (
    <div aria-hidden className={`pointer-events-none flex items-center gap-3 text-cobalt-hi/70 ${className}`}>
      <span className="h-3 w-px bg-current" />
      <span className="h-px flex-1 bg-current" />
      <span className="font-mono text-[10px] tracking-[0.18em] whitespace-nowrap text-cobalt-hi uppercase">{label}</span>
      <span className="h-px flex-1 bg-current" />
      <span className="h-3 w-px bg-current" />
    </div>
  );
}

/** Thin cross-hairs that follow a fine pointer, with a live coordinate read-out. */
function Crosshair({ area }: { area: React.RefObject<HTMLElement | null> }) {
  const h = useRef<HTMLDivElement>(null);
  const v = useRef<HTMLDivElement>(null);
  const tag = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = area.current;
    if (!el || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    let raf = 0;
    const show = (on: boolean) => {
      for (const n of [h.current, v.current, tag.current]) n?.style.setProperty("opacity", on ? "1" : "0");
    };
    const move = (e: PointerEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        const x = Math.round(e.clientX - r.left);
        const y = Math.round(e.clientY - r.top);
        h.current?.style.setProperty("transform", `translateY(${y}px)`);
        v.current?.style.setProperty("transform", `translateX(${x}px)`);
        if (tag.current) {
          tag.current.style.transform = `translate(${x + 12}px, ${y + 12}px)`;
          tag.current.textContent = `X ${String(x).padStart(4, "0")}  Y ${String(y).padStart(4, "0")}`;
        }
        show(true);
      });
    };
    const leave = () => show(false);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, [area]);

  const base = "pointer-events-none absolute top-0 left-0 opacity-0 transition-opacity duration-200";
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-[5] overflow-hidden">
      <div ref={h} className={`${base} h-px w-full bg-cobalt-hi/25`} />
      <div ref={v} className={`${base} h-full w-px bg-cobalt-hi/25`} />
      <span
        ref={tag}
        className={`${base} rounded-[3px] bg-ink-0/80 px-1.5 py-0.5 font-mono text-[10px] whitespace-pre text-cobalt-hi`}
      />
    </div>
  );
}

/* ----------------------------------------------------------------- hero */

export function BlueprintHero() {
  const sheet = useRef<HTMLDivElement>(null);
  const { play, instant } = useDrawGate(sheet, "0px");
  const t = (delay: number, duration = 0.7) => (instant ? { duration: 0 } : { duration, delay, ease: EASE });
  const on = play || instant;

  const cells: { label: string; value: React.ReactNode; className?: string }[] = [
    { label: "Role", value: "Full-stack + AI developer" },
    {
      label: "Status",
      value: (
        <span className="inline-flex items-center gap-2">
          <span className="relative flex size-2">
            <span className="absolute inset-0 animate-ping rounded-full bg-cobalt opacity-60" />
            <span className="relative size-2 rounded-full bg-cobalt" />
          </span>
          Open to work
        </span>
      ),
    },
    { label: "Shipped", value: `${String(featuredProjects.length).padStart(2, "0")} live products` },
    { label: "Peak load", value: peak ? `${peak.value} ${peak.label.replace(" at peak", "")}` : "" },
  ];

  return (
    <section id="top" aria-labelledby="hero-name" className="relative min-h-dvh w-full bg-ink-0 px-3 pt-[72px] pb-3 ipad:px-5 ipad:pb-5">
      {/* The sheet */}
      <div
        ref={sheet}
        className="relative flex min-h-[calc(100dvh-84px)] flex-col overflow-hidden ipad:min-h-[calc(100dvh-92px)] desktop-sm:min-h-[760px]"
      >
        {/* Blueprint ground: fine and major grid, light from the top right */}
        <div aria-hidden className="pointer-events-none absolute inset-0" style={BLUEPRINT_GROUND} />

        {/* Frame: the border rules itself in */}
        <motion.div
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-[6px] border border-line-strong"
          initial={false}
          animate={{ opacity: on ? 1 : 0, clipPath: on ? "inset(0 0 0 0)" : "inset(0 100% 100% 0)" }}
          transition={t(0, 0.9)}
        />
        <motion.div initial={false} animate={{ opacity: on ? 1 : 0 }} transition={t(0.3, 0.6)}>
          <Ruler axis="x" />
          <Ruler axis="y" />
          <RegMark className="top-5 right-3" />
          <RegMark className="bottom-3 left-3 hidden ipad:block" />
        </motion.div>

        <Crosshair area={sheet} />

        {/* Drawing information, top edge */}
        <div className="relative z-10 flex items-start justify-between gap-6 px-5 pt-8 font-mono text-[10px] tracking-[0.16em] text-fg-dim uppercase ipad:px-10 ipad:pt-9 ipad:text-[11px]">
          <p>
            Dwg. AT-01 <span className="text-cobalt-hi">·</span> Sheet 01 / 05
          </p>
          <p className="hidden ipad:block">
            Portfolio, rev. 2026 <span className="text-cobalt-hi">·</span> Scale 1:1
          </p>
        </div>

        {/* Statement and actions */}
        <div className="relative z-20 mt-8 flex flex-col gap-6 px-5 ipad:mt-12 ipad:px-10 desktop-sm:max-w-[560px]">
          <motion.p
            className="max-w-[34ch] text-[18px] leading-[1.45] text-fg-muted ipad:text-[21px]"
            initial={false}
            animate={{ opacity: on ? 1 : 0, y: on ? 0 : 12 }}
            transition={t(0.35)}
          >
            <span className="text-fg">Full-stack and AI developer, CSE student.</span> I plan the system on paper,
            then ship it to real people.
          </motion.p>
          <motion.div
            className="flex flex-wrap gap-3"
            initial={false}
            animate={{ opacity: on ? 1 : 0, y: on ? 0 : 12 }}
            transition={t(0.45)}
          >
            <a href="#builds" className="btn btn-primary">
              See the work
              <ArrowDownRight size={16} weight="bold" />
            </a>
            <a href="#contact" className="btn btn-ghost">
              Say hi
            </a>
          </motion.div>
        </div>

        {/* Taped to the drawing: the track record (desktop) */}
        <StickyNotes className="pointer-events-none hidden desktop-sm:absolute desktop-sm:top-[96px] desktop-sm:right-[56px] desktop-sm:z-30 desktop-sm:block desktop-sm:h-[300px] desktop-sm:w-[510px] full-hd:right-[120px]" />

        {/* The name, drafted at full scale. Outline is the sketch, fill is the shipped thing. */}
        <div className="relative z-10 mt-auto px-4 pt-14 pb-[2.5vw] ipad:px-8 desktop-sm:pt-6">
          <h1 id="hero-name" className="sr-only">
            {site.name}, full-stack and AI developer
          </h1>

          <Dimension label="Full-stack × AI" className="mb-3 w-[46%] ipad:mb-5 ipad:w-[40%]" />

          <div
            aria-hidden
            className="font-display text-[22.5vw] leading-[0.8] font-semibold tracking-[-0.055em] select-none desktop-sm:text-[17.2vw] ultrawide:text-[300px]"
          >
            {/* Line 1 fills in once: shipped */}
            <span className="relative block w-fit">
              <span className="text-transparent [-webkit-text-stroke:1.5px_var(--color-cobalt-hi)]">Anant</span>
              <motion.span
                className="absolute inset-0 text-fg"
                initial={false}
                animate={{ clipPath: on ? "inset(-10% -2% -10% 0)" : "inset(-10% 100% -10% 0)" }}
                transition={t(0.55, 0.75)}
              >
                Anant
              </motion.span>
              {!instant && (
                <motion.span
                  className="absolute inset-y-[6%] w-[3px] bg-cobalt shadow-[0_0_18px_3px_rgb(77_107_255/0.7)]"
                  initial={false}
                  animate={on ? { left: ["0%", "100%"], opacity: [1, 1, 0] } : { left: "0%", opacity: 0 }}
                  transition={{ duration: 0.75, delay: 0.55, ease: EASE, times: [0, 0.85, 1] }}
                />
              )}
            </span>

            {/* Line 2 stays a sketch until you hover it */}
            <span className="group relative ml-[8vw] block w-fit pointer-fine:cursor-crosshair desktop-sm:ml-[21vw]">
              <span className="text-transparent [-webkit-text-stroke:1.5px_var(--color-cobalt-hi)]">Tirupati</span>
              <span className="absolute inset-0 text-cobalt-hi transition-[clip-path] duration-500 ease-[cubic-bezier(0.65,0,0.35,1)] [clip-path:inset(-10%_100%_-10%_0)] group-hover:[clip-path:inset(-10%_-2%_-10%_0)]">
                Tirupati
              </span>
              {/* tracking-normal: the name's em-based tracking would inherit as a fixed -14px */}
              <span className="pointer-events-none absolute top-[38%] left-full ml-4 hidden flex-col items-start tracking-normal desktop-sm:flex">
                <Scribble rotate={-6} delay={1.4} className="text-[26px]">
                  hover to ship it
                </Scribble>
                <DrawnArrow variant="swoop" rotate={150} delay={1.9} className="-mt-1 ml-2 h-[40px] w-[52px]" />
              </span>
            </span>
          </div>

          {/* Signed off, in the open space beside the first line */}
          <div className="pointer-events-none absolute top-[30%] left-[58%] hidden -rotate-6 items-end gap-3 desktop-sm:flex">
            <span className="mb-2 font-mono text-[10px] tracking-[0.18em] text-fg-dim uppercase">Approved</span>
            <Signature className="h-[64px] w-auto" delay={1.1} />
          </div>
        </div>

        {/* Title block */}
        <motion.dl
          className="relative z-20 mx-3 mt-6 mb-3 grid grid-cols-2 overflow-hidden rounded-[4px] border border-line-strong bg-ink-0/70 backdrop-blur-sm ipad:mx-5 ipad:mb-5 desktop-sm:grid-cols-[repeat(4,minmax(0,1fr))_minmax(0,2.2fr)]"
          initial={false}
          animate={{ opacity: on ? 1 : 0, y: on ? 0 : 16 }}
          transition={t(0.7)}
        >
          {cells.map((c) => (
            <div key={c.label} className="border-r border-b border-line px-4 py-3 desktop-sm:border-b-0">
              <dt className="font-mono text-[10px] tracking-[0.16em] text-fg-dim uppercase">{c.label}</dt>
              <dd className="mt-1 text-[14px] text-fg">{c.value}</dd>
            </div>
          ))}
          <div className="col-span-2 px-4 py-3 desktop-sm:col-span-1">
            <dt className="font-mono text-[10px] tracking-[0.16em] text-fg-dim uppercase">Plates</dt>
            <dd className="mt-1">
              <ul className="flex flex-wrap gap-x-4 gap-y-1 text-[14px]">
                {featuredProjects.map((p, i) => (
                  <li key={p.slug}>
                    <Link
                      href={`/work/${p.slug}`}
                      className="group/plate relative inline-flex items-center gap-1 text-fg-muted transition-colors duration-200 before:absolute before:-inset-y-2 before:-inset-x-1 before:content-[''] hover:text-fg"
                    >
                      <span className="font-mono text-[11px] text-cobalt-hi">{String(i + 1).padStart(2, "0")}</span>
                      {p.name}
                      <ArrowUpRight
                        size={12}
                        weight="bold"
                        className="opacity-0 transition-opacity duration-200 group-hover/plate:opacity-100"
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            </dd>
          </div>
        </motion.dl>
      </div>
    </section>
  );
}
