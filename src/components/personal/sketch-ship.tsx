"use client";

import Image from "next/image";
import Link from "next/link";
import { memo, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { animate, motion, useInView, useMotionValueEvent, useScroll, useTransform } from "motion/react";
import { ArrowRight, ArrowUpRight, GithubLogo } from "@phosphor-icons/react";

import { useMotionPaused } from "@/lib/motion-pref";
import type { Project } from "@/lib/projects";
import type { Sketch, SketchNode } from "@/lib/sketches";
import { BLUEPRINT_GROUND } from "./blueprint";
import { DecodeText, scrambleChar } from "./decode-text";
import { useDrawGate } from "./reveal";
import { Scribble } from "./scribble";

/**
 * Sketch → Ship: the site's anchor. Each project is a chapter whose stage first
 * shows how the product works as a hand-drawn flow (the "write" verb), then
 * decodes, behind a scrambling ASCII edge, into the shipped product (the
 * "decode" verb). The visitor can flip between the two at any time.
 *
 * Plays once in view, after the intro. Under reduced motion or with the site's
 * motion toggle off it opens on the shipped product and flips instantly.
 * Both states are real content: the sketch is a labelled SVG, the product a
 * captioned screenshot.
 */

const W = 640;
const H = 400;
const NODE_H = 46;
const INK = "#0F1638";
const PEN = "#2335B0";
const WRITE_EASE = [0.65, 0, 0.35, 1] as const;
const DECODE_MS = 0.62;

/* ------------------------------------------------------------ geometry */

/** Deterministic wobble so every visit draws the same hand. */
function rng(seed: string) {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

const nodeW = (n: SketchNode) => Math.max(92, n.label.length * 9.4 + 34);

/** A hand-drawn rounded box: slightly uneven corners, the stroke overshoots where it closes. */
function roughBox(n: SketchNode, seed: string) {
  const r = rng(seed);
  const j = (a = 2.4) => (r() - 0.5) * a;
  const w = nodeW(n);
  const x = n.x - w / 2;
  const y = n.y - NODE_H / 2;
  const c = 10;
  return [
    `M ${x + c + j()} ${y + j()}`,
    `L ${x + w - c + j()} ${y + j()}`,
    `Q ${x + w + j()} ${y + j()} ${x + w + j()} ${y + c + j()}`,
    `L ${x + w + j()} ${y + NODE_H - c + j()}`,
    `Q ${x + w + j()} ${y + NODE_H + j()} ${x + w - c + j()} ${y + NODE_H + j()}`,
    `L ${x + c + j()} ${y + NODE_H + j()}`,
    `Q ${x + j()} ${y + NODE_H + j()} ${x + j()} ${y + NODE_H - c + j()}`,
    `L ${x + j()} ${y + c + j()}`,
    `Q ${x + j()} ${y + j()} ${x + c + 14 + j(4)} ${y - 1.5 + j()}`,
  ].join(" ");
}

/** A curved connector between two boxes plus its arrowhead. */
function connector(a: SketchNode, b: SketchNode) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const gap = 8;
  let s: [number, number];
  let e: [number, number];
  let c1: [number, number];
  let c2: [number, number];
  if (Math.abs(dx) > Math.abs(dy) * 1.1) {
    const sx = Math.sign(dx);
    s = [a.x + sx * (nodeW(a) / 2 + gap), a.y];
    e = [b.x - sx * (nodeW(b) / 2 + gap), b.y];
    c1 = [s[0] + (e[0] - s[0]) * 0.45, s[1]];
    c2 = [e[0] - (e[0] - s[0]) * 0.45, e[1]];
  } else {
    const sy = Math.sign(dy) || 1;
    s = [a.x, a.y + sy * (NODE_H / 2 + gap)];
    e = [b.x, b.y - sy * (NODE_H / 2 + gap)];
    c1 = [s[0], s[1] + (e[1] - s[1]) * 0.45];
    c2 = [e[0], e[1] - (e[1] - s[1]) * 0.45];
  }
  const ang = Math.atan2(e[1] - c2[1], e[0] - c2[0]);
  const head = (da: number) => [e[0] - Math.cos(ang + da) * 11, e[1] - Math.sin(ang + da) * 11];
  const [h1x, h1y] = head(0.5);
  const [h2x, h2y] = head(-0.5);
  return {
    body: `M ${s[0]} ${s[1]} C ${c1[0]} ${c1[1]}, ${c2[0]} ${c2[1]}, ${e[0]} ${e[1]}`,
    head: `M ${h1x} ${h1y} L ${e[0]} ${e[1]} L ${h2x} ${h2y}`,
  };
}

/* ---------------------------------------------------------------- sketch */

const SketchSheet = memo(function SketchSheet({
  sketch,
  slug,
  drawn,
  instant,
}: {
  sketch: Sketch;
  slug: string;
  drawn: boolean;
  instant: boolean;
}) {
  const byId = useMemo(() => new Map(sketch.nodes.map((n) => [n.id, n])), [sketch]);
  const t = (delay: number, duration: number) =>
    instant ? { duration: 0 } : { duration, delay, ease: WRITE_EASE };
  const nodeStep = 0.12;
  const edgesAt = sketch.nodes.length * nodeStep + 0.25;
  const notesAt = edgesAt + sketch.edges.length * 0.1 + 0.2;
  const desc = `${sketch.title}: ${sketch.edges
    .map(([a, b]) => `${byId.get(a)?.label} to ${byId.get(b)?.label}`)
    .join(", ")}.`;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={desc} className="absolute inset-0 size-full">
      <motion.text
        x={24}
        y={36}
        fill={PEN}
        fontSize={17}
        style={{ fontFamily: "var(--font-satisfy)" }}
        initial={false}
        animate={{ opacity: drawn ? 0.85 : 0 }}
        transition={t(0, 0.4)}
      >
        {sketch.title}
      </motion.text>

      {sketch.nodes.map((n, i) => (
        <g key={n.id}>
          <motion.path
            d={roughBox(n, `${slug}-${n.id}`)}
            fill={n.accent ? "rgb(77 107 255 / 0.12)" : "none"}
            stroke={n.accent ? PEN : INK}
            strokeWidth={n.accent ? 2.2 : 1.7}
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={false}
            animate={{ pathLength: drawn ? 1 : 0, opacity: drawn ? 1 : 0 }}
            transition={{ pathLength: t(i * nodeStep, 0.5), opacity: t(i * nodeStep, 0.05) }}
          />
          <motion.text
            x={n.x}
            y={n.y + 6}
            textAnchor="middle"
            fill={n.accent ? PEN : INK}
            fontSize={19}
            style={{ fontFamily: "var(--font-satisfy)" }}
            initial={false}
            animate={{ opacity: drawn ? 1 : 0 }}
            transition={t(i * nodeStep + 0.3, 0.3)}
          >
            {n.label}
          </motion.text>
        </g>
      ))}

      {sketch.edges.map(([from, to], i) => {
        const a = byId.get(from);
        const b = byId.get(to);
        if (!a || !b) return null;
        const c = connector(a, b);
        const d = edgesAt + i * 0.1;
        return (
          <g key={`${from}-${to}`} stroke={INK} strokeWidth={1.6} strokeLinecap="round" fill="none">
            <motion.path
              d={c.body}
              initial={false}
              animate={{ pathLength: drawn ? 1 : 0, opacity: drawn ? 0.85 : 0 }}
              transition={{ pathLength: t(d, 0.4), opacity: t(d, 0.05) }}
            />
            <motion.path
              d={c.head}
              strokeLinejoin="round"
              initial={false}
              animate={{ pathLength: drawn ? 1 : 0, opacity: drawn ? 0.85 : 0 }}
              transition={{ pathLength: t(d + 0.35, 0.15), opacity: t(d + 0.35, 0.05) }}
            />
          </g>
        );
      })}

      {sketch.notes.map((note, i) => (
        <motion.text
          key={note.text}
          x={note.x}
          y={note.y}
          textAnchor="middle"
          fill={PEN}
          fontSize={18}
          transform={`rotate(${note.rotate ?? 0} ${note.x} ${note.y})`}
          style={{ fontFamily: "var(--font-satisfy)" }}
          initial={false}
          animate={{ opacity: drawn ? 1 : 0, clipPath: drawn ? "inset(-30% -5% -30% -5%)" : "inset(-30% 105% -30% -5%)" }}
          transition={t(notesAt + i * 0.25, 0.7)}
        >
          {note.text}
        </motion.text>
      ))}
    </svg>
  );
});

/* ----------------------------------------------------------------- stage */

type View = "sketch" | "shipped";

/** The flip stage on its own, for the case-study pages. */
export function SketchShipStage({ project, sketch, index = 0 }: { project: Project; sketch: Sketch; index?: number }) {
  return <Stage project={project} sketch={sketch} index={index} />;
}

function Stage({ project, sketch, index }: { project: Project; sketch: Sketch; index: number }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const { play, instant } = useDrawGate(stageRef, "0px 0px -25% 0px");
  // p: how much of the shipped product is uncovered, 0 (all sketch) → 1 (all shipped).
  const [p, setP] = useState(instant ? 1 : 0);
  const [view, setView] = useState<View>("sketch");
  const [drawn, setDrawn] = useState(false);
  const touched = useRef(false);
  const anim = useRef<ReturnType<typeof animate> | null>(null);

  const go = (to: View) => {
    setView(to);
    setDrawn(true);
    anim.current?.stop();
    const target = to === "shipped" ? 1 : 0;
    if (instant) {
      setP(target);
      return;
    }
    anim.current = animate(p, target, { duration: DECODE_MS, ease: [0.65, 0, 0.35, 1], onUpdate: setP });
  };

  // Reduced motion / motion off: open on the product, nothing plays.
  useEffect(() => {
    if (!instant) return;
    anim.current?.stop();
    setDrawn(true);
    if (touched.current) {
      setP(view === "shipped" ? 1 : 0);
    } else {
      setView("shipped");
      setP(1);
    }
    // only reacts to the motion setting changing
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [instant]);

  // In view: write the sketch, let it be read, then decode into what shipped.
  useEffect(() => {
    if (!play || instant) return;
    setDrawn(true);
    const timer = setTimeout(() => {
      if (!touched.current) go("shipped");
    }, 2600);
    return () => clearTimeout(timer);
    // go is stable enough for a one-shot timer
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [play, instant]);

  useEffect(() => () => anim.current?.stop(), []);

  const flip = (to: View) => {
    touched.current = true;
    go(to);
  };

  return (
    <div className="flex flex-col gap-4">
      <StageFrame
        ref={stageRef}
        project={project}
        sketch={sketch}
        index={index}
        p={p}
        drawn={drawn}
        instant={instant}
        view={view}
      />

      {/* Flip control */}
      <div
        role="group"
        aria-label={`${project.name}: view`}
        className="flex items-center gap-1 self-start rounded-full border border-line bg-ink-1 p-1"
      >
        {(["sketch", "shipped"] as const).map((v) => (
          <button
            key={v}
            type="button"
            aria-pressed={view === v}
            onClick={() => flip(v)}
            className={`relative rounded-full px-4 py-1.5 font-mono text-[12px] tracking-[0.08em] uppercase transition-colors duration-200 before:absolute before:-inset-y-1.5 before:inset-x-0 before:content-[''] ${
              view === v ? "bg-ink-4 text-fg" : "text-fg-dim hover:text-fg"
            }`}
          >
            {v === "sketch" ? "Sketch" : "Shipped"}
          </button>
        ))}
      </div>
    </div>
  );
}

/**
 * The picture itself: a browser window whose page is the sketch on dotted paper,
 * uncovered from the left (p: 0 all sketch → 1 all shipped) behind a cobalt
 * seam and a column of scrambling ASCII. Driven by time (Stage) or by scroll
 * (the pinned plates).
 */
function StageFrame({
  ref,
  project,
  sketch,
  index,
  p,
  drawn,
  instant,
  view,
  className = "",
}: {
  ref?: React.Ref<HTMLDivElement>;
  project: Project;
  sketch: Sketch;
  index: number;
  p: number;
  drawn: boolean;
  instant: boolean;
  view: View;
  className?: string;
}) {
  const edging = p > 0.001 && p < 0.999;
  const frame = Math.floor(p * 60);

  return (
      <div
        ref={ref}
        className={`overflow-hidden rounded-card border border-line bg-ink-2 shadow-[0_30px_80px_-40px_rgb(3_6_20/0.9)] ${className}`}
      >
        {/* Browser chrome: the plan and the product live in the same window. */}
        <div className="flex h-9 items-center gap-1.5 border-b border-line px-4">
          <span className="size-2.5 rounded-full bg-ink-4" />
          <span className="size-2.5 rounded-full bg-ink-4" />
          <span className="size-2.5 rounded-full bg-ink-4" />
          <span className="mx-auto truncate rounded-full bg-ink-3 px-4 py-0.5 font-mono text-[11px] text-fg-dim">
            {p < 0.5 ? `sketch / ${project.slug}` : project.domain}
          </span>
        </div>

        <div className="relative aspect-[16/10] overflow-hidden">
          {/* Shipped */}
          <Image
            src={project.image}
            alt={`${project.name}, the shipped product's home page`}
            fill
            sizes="(min-width: 1024px) 720px, 100vw"
            className="object-cover object-top"
            aria-hidden={view !== "shipped"}
          />

          {/* Sketch, on dotted paper, uncovered from the left as it decodes */}
          <div
            className="absolute inset-0 bg-[#F4F6FF]"
            style={{
              backgroundImage: "radial-gradient(rgb(35 53 176 / 0.16) 1px, transparent 1.2px)",
              backgroundSize: "18px 18px",
              clipPath: `inset(0 0 0 ${(p * 100).toFixed(2)}%)`,
              // fully decoded: drop the layer, so no sub-pixel sliver of paper remains
              visibility: p >= 0.999 ? "hidden" : "visible",
            }}
            aria-hidden={view !== "sketch"}
          >
            <SketchSheet sketch={sketch} slug={project.slug} drawn={drawn} instant={instant} />
          </div>

          {/* The decode edge: a cobalt seam trailing a column of scrambling ASCII */}
          {edging && (
            <div
              aria-hidden
              className="pointer-events-none absolute inset-y-0 flex"
              style={{ left: `${p * 100}%`, transform: "translateX(-100%)" }}
            >
              <div className="flex w-7 flex-col items-center justify-around bg-gradient-to-r from-transparent to-ink-0/85 font-mono text-[12px] leading-none text-cobalt-hi">
                {Array.from({ length: 14 }, (_, r) => (
                  <span key={r}>{scrambleChar(r * 13 + frame + index * 31)}</span>
                ))}
              </div>
              <div className="w-[2px] bg-cobalt shadow-[0_0_14px_2px_rgb(77_107_255/0.7)]" />
            </div>
          )}
        </div>
      </div>
  );
}

/* --------------------------------------------------------------- chapter */

export function SketchShipChapter({ project, sketch, index }: { project: Project; sketch: Sketch; index: number }) {
  const flipSide = index % 2 === 1;
  return (
    <article
      aria-labelledby={`chapter-${project.slug}`}
      className={`grid items-center gap-10 desktop-sm:gap-16 ${
        flipSide
          ? "desktop-sm:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]"
          : "desktop-sm:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]"
      }`}
    >
      <div className={`flex flex-col ${flipSide ? "desktop-sm:order-2" : ""}`}>
        <p className="font-mono text-[12px] tracking-[0.16em] text-cobalt-hi uppercase">
          {String(index + 1).padStart(2, "0")} / {project.tagline}
        </p>
        <h3
          id={`chapter-${project.slug}`}
          className="mt-4 font-display text-[40px] leading-[1] font-medium tracking-[-0.035em] text-fg ipad:text-[52px]"
        >
          {project.name}
        </h3>
        <p className="mt-5 max-w-[46ch] text-[16px] leading-relaxed text-fg-muted ipad:text-[17px]">{project.summary}</p>

        <dl className="mt-8 grid grid-cols-[auto_minmax(0,1fr)] gap-x-6 gap-y-5 border-t border-line pt-6">
          <dt className="pt-1 font-mono text-[11px] tracking-[0.12em] text-fg-dim uppercase">Outcome</dt>
          <dd>
            <span className="block font-display text-[34px] leading-none font-medium tracking-[-0.03em] text-cobalt-hi">
              <DecodeText text={project.headline.value} />
            </span>
            <span className="mt-1.5 block text-[14px] text-fg-muted">{project.headline.label}</span>
          </dd>
          <dt className="pt-0.5 font-mono text-[11px] tracking-[0.12em] text-fg-dim uppercase">My part</dt>
          <dd className="text-[15px] leading-relaxed text-fg">{project.role}</dd>
          <dt className="pt-1 font-mono text-[11px] tracking-[0.12em] text-fg-dim uppercase">Stack</dt>
          <dd>
            <ul className="flex flex-wrap gap-1.5">
              {project.stack.slice(0, 5).map((s) => (
                <li key={s} className="rounded-full border border-line px-2.5 py-0.5 text-[12px] text-fg-muted">
                  {s}
                </li>
              ))}
            </ul>
          </dd>
        </dl>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Link href={`/work/${project.slug}`} className="btn btn-primary">
            Read the build
            <ArrowRight size={15} weight="bold" />
          </Link>
          <a href={project.url} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
            Live
            <ArrowUpRight size={15} weight="bold" />
          </a>
          <a
            href={project.repo}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${project.name} source code on GitHub`}
            className="btn btn-ghost"
          >
            <GithubLogo size={16} />
            Code
          </a>
        </div>
      </div>

      <div className={flipSide ? "desktop-sm:order-1" : ""}>
        <Stage project={project} sketch={sketch} index={index} />
      </div>
    </article>
  );
}

/* --------------------------------------------------------------- section */

type Item = { project: Project; sketch: Sketch };

/**
 * Wide screens with motion on get the pinned plates (scroll drives the sketch
 * → ship decode, sheet by sheet, sideways). Phones, reduced motion and the
 * motion toggle get the same chapters stacked vertically, with the flip control.
 */
export function SketchShipSection({ items }: { items: Item[] }) {
  const wide = useSyncExternalStore(subscribeWide, () => window.matchMedia(WIDE).matches, () => false);
  const still = useMotionPaused();
  return (
    <section id="builds" aria-labelledby="builds-title" className="relative bg-ink-0">
      <SectionHead />
      {wide && !still ? <PinnedPlates items={items} /> : <ChapterList items={items} />}
    </section>
  );
}

const WIDE = "(min-width: 64rem)";
function subscribeWide(cb: () => void) {
  const mq = window.matchMedia(WIDE);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

/** The section's statement, in the hero's language: outline is the plan, solid is what shipped. */
function SectionHead() {
  return (
    <header className="relative overflow-hidden px-5 pt-28 pb-16 ipad:px-10 ipad:pt-36 desktop-sm:px-14 desktop-sm:pb-24">
      <div aria-hidden className="pointer-events-none absolute inset-0" style={BLUEPRINT_GROUND} />
      <p className="relative font-mono text-[12px] tracking-[0.16em] text-cobalt-hi uppercase">02 / Selected work</p>
      <h2
        id="builds-title"
        className="relative mt-6 font-display text-[19vw] leading-[0.82] font-semibold tracking-[-0.055em] text-fg desktop-sm:text-[12.5vw]"
      >
        <span className="text-transparent [-webkit-text-stroke:1.5px_var(--color-cobalt-hi)]">Sketch</span>
        <span className="mx-[0.12em] inline-block -translate-y-[0.08em] font-mono text-[0.42em] font-normal tracking-normal text-cobalt">
          →
        </span>
        <br className="desktop-sm:hidden" />
        ship.
      </h2>
      <div className="relative mt-10 flex flex-col gap-6 desktop-sm:ml-auto desktop-sm:max-w-[460px]">
        <p className="text-[17px] leading-relaxed text-fg-muted ipad:text-[19px]">
          Four products, each one planned on paper before a line of code. Watch every plan decode into the thing that
          actually shipped.
        </p>
        <span aria-hidden className="hidden desktop-sm:block">
          <Scribble rotate={-5} delay={0.4} className="text-[26px]">
            plan first, then build
          </Scribble>
        </span>
      </div>
    </header>
  );
}

function ChapterList({ items }: { items: Item[] }) {
  return (
    <div className="mx-auto flex max-w-[1280px] flex-col gap-28 px-5 pb-24 ipad:gap-36 ipad:px-10 ipad:pb-32 desktop-sm:px-14">
      {items.map(({ project, sketch }, i) => (
        <SketchShipChapter key={project.slug} project={project} sketch={sketch} index={i} />
      ))}
    </div>
  );
}

/* ---------------------------------------------------------- pinned plates */

/** Share of each sheet's scroll spent on the sheet itself (plan, then decode); the rest slides to the next. */
const HOLD = 0.62;
const VH_PER_SHEET = 125;
const smoothstep = (v: number) => {
  const x = Math.min(1, Math.max(0, v));
  return x * x * (3 - 2 * x);
};

function PinnedPlates({ items }: { items: Item[] }) {
  const n = items.length;
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const inView = useInView(ref, { margin: "0px 0px -30% 0px" });

  const split = (g: number) => {
    const s = Math.min(Math.max(g, 0) * n, n - 1e-6);
    const i = Math.floor(s);
    const u = s - i;
    const move = i < n - 1 ? smoothstep((u - HOLD) / (1 - HOLD)) : 0;
    return { i, u, move };
  };

  const x = useTransform(scrollYProgress, (g) => {
    const { i, move } = split(g);
    return `${-(i + move) * 100}vw`;
  });
  const bar = useTransform(scrollYProgress, (g) => `scaleX(${Math.min(1, Math.max(0, g))})`);

  const [state, setState] = useState(() => ({ active: 0, ps: items.map(() => 0) }));
  const activeRef = useRef(0);
  useMotionValueEvent(scrollYProgress, "change", (g) => {
    const { i, u, move } = split(g);
    const active = move > 0.5 ? i + 1 : i;
    activeRef.current = active;
    const ps = items.map((_, j) =>
      j < i ? 1 : j > i ? 0 : Math.round(smoothstep((u - 0.2) / (HOLD - 0.32)) * 100) / 100,
    );
    setState((s) => (s.active === active && s.ps.every((v, k) => v === ps[k]) ? s : { active, ps }));
  });

  /** Whether the sticky stage currently fills the viewport. */
  const isPinned = () => {
    const r = ref.current?.getBoundingClientRect();
    return !!r && r.top <= 1 && r.bottom >= window.innerHeight - 1;
  };

  /** Scroll so sheet i is on screen, still in its plan state. */
  const jumpTo = (i: number, smooth = true) => {
    const el = ref.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const span = el.offsetHeight - window.innerHeight;
    // "instant", not "auto": the page sets scroll-behavior: smooth, which "auto" would inherit.
    window.scrollTo({ top: top + (span * (i + 0.04)) / n, behavior: smooth ? "smooth" : "instant" });
  };

  return (
    <div ref={ref} className="relative" style={{ height: `${n * VH_PER_SHEET}vh` }}>
      {/* overflow-clip, not hidden: focusing a link on an off-screen sheet must not scroll this box sideways
          (that would fight the scroll-linked track); jumpTo brings the sheet into view instead. */}
      <div className="sticky top-0 h-dvh overflow-clip">
        <motion.div className="flex h-full" style={{ x, width: `${n * 100}vw` }}>
          {items.map(({ project, sketch }, i) => (
            <PlateSheet
              key={project.slug}
              project={project}
              sketch={sketch}
              index={i}
              total={n}
              p={state.ps[i]}
              drawn={inView && i <= state.active + 1}
              onFocus={() => {
                // After the browser's own focus scroll, bring this sheet on screen if it isn't.
                requestAnimationFrame(() => {
                  if (activeRef.current !== i || !isPinned()) jumpTo(i, false);
                });
              }}
            />
          ))}
        </motion.div>

        {/* Plate index: where you are, and a way to jump */}
        <nav
          aria-label="Selected work plates"
          className="absolute inset-x-10 bottom-5 flex items-center gap-8 font-mono text-[11px] tracking-[0.14em] uppercase"
        >
          <ol className="flex items-center gap-6">
            {items.map(({ project }, i) => (
              <li key={project.slug}>
                <button
                  type="button"
                  aria-current={state.active === i ? "step" : undefined}
                  onClick={() => jumpTo(i)}
                  className={`relative transition-colors duration-200 before:absolute before:-inset-3 before:content-[''] ${
                    state.active === i ? "text-fg" : "text-fg-dim hover:text-fg-muted"
                  }`}
                >
                  <span className="text-cobalt-hi">{String(i + 1).padStart(2, "0")}</span> {project.name}
                </button>
              </li>
            ))}
          </ol>
          <span aria-hidden className="relative h-px flex-1 bg-line-strong">
            <motion.span className="absolute inset-0 origin-left bg-cobalt" style={{ transform: bar }} />
          </span>
          <span aria-hidden className="text-fg-dim">scroll</span>
        </nav>
      </div>
    </div>
  );
}

function PlateSheet({
  project,
  sketch,
  index,
  total,
  p,
  drawn,
  onFocus,
}: {
  project: Project;
  sketch: Sketch;
  index: number;
  total: number;
  p: number;
  drawn: boolean;
  onFocus: () => void;
}) {
  const num = String(index + 1).padStart(2, "0");
  return (
    <article
      aria-labelledby={`plate-${project.slug}`}
      onFocusCapture={onFocus}
      className="relative h-full w-screen shrink-0 px-10 pt-[84px] pb-[64px]"
    >
      <div className="relative grid h-full grid-cols-[minmax(0,4fr)_minmax(0,7fr)] items-center gap-14 overflow-clip rounded-[6px] border border-line-strong px-12 full-hd:px-20">
        <div aria-hidden className="pointer-events-none absolute inset-0" style={BLUEPRINT_GROUND} />

        {/* Plate number, drafted huge behind the copy */}
        <span
          aria-hidden
          className="pointer-events-none absolute -bottom-[0.18em] left-6 font-display text-[30vw] leading-none font-semibold tracking-[-0.06em] text-transparent select-none [-webkit-text-stroke:1px_rgb(147_166_255/0.16)]"
        >
          {num}
        </span>

        {/* Drawing information */}
        <p className="absolute top-5 left-12 font-mono text-[10px] tracking-[0.16em] text-fg-dim uppercase full-hd:left-20">
          Plate {num} / {String(total).padStart(2, "0")} <span className="text-cobalt-hi">·</span> {project.tagline}
        </p>
        <p className="absolute top-5 right-12 font-mono text-[10px] tracking-[0.16em] text-fg-dim uppercase full-hd:right-20">
          {project.domain}
        </p>

        <div className="relative flex flex-col">
          <h3
            id={`plate-${project.slug}`}
            className="font-display text-[clamp(48px,5.2vw,88px)] leading-[0.95] font-semibold tracking-[-0.045em] text-fg"
          >
            {project.name}
          </h3>
          <p className="mt-5 max-w-[42ch] text-[16px] leading-relaxed text-fg-muted">{project.summary}</p>

          <dl className="mt-8 grid grid-cols-[auto_minmax(0,1fr)] gap-x-6 gap-y-4 border-t border-line pt-6">
            <dt className="pt-2 font-mono text-[10px] tracking-[0.14em] text-fg-dim uppercase">Outcome</dt>
            <dd>
              <span className="block font-display text-[44px] leading-none font-semibold tracking-[-0.04em] text-cobalt-hi">
                {project.headline.value}
              </span>
              <span className="mt-1.5 block text-[14px] text-fg-muted">{project.headline.label}</span>
            </dd>
            <dt className="font-mono text-[10px] tracking-[0.14em] text-fg-dim uppercase">My part</dt>
            <dd className="text-[14px] leading-relaxed text-fg">{project.role}</dd>
            <dt className="font-mono text-[10px] tracking-[0.14em] text-fg-dim uppercase">Stack</dt>
            <dd className="text-[14px] text-fg-muted">{project.stack.slice(0, 5).join(" · ")}</dd>
          </dl>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link href={`/work/${project.slug}`} className="btn btn-primary">
              Read the build
              <ArrowRight size={15} weight="bold" />
            </Link>
            <a href={project.url} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
              Live
              <ArrowUpRight size={15} weight="bold" />
            </a>
            <a
              href={project.repo}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${project.name} source code on GitHub`}
              className="btn btn-ghost"
            >
              <GithubLogo size={16} />
              Code
            </a>
          </div>
        </div>

        <div className="relative flex flex-col gap-3">
          <StageFrame
            project={project}
            sketch={sketch}
            index={index}
            p={p}
            drawn={drawn}
            instant={false}
            view={p >= 0.5 ? "shipped" : "sketch"}
          />
          {/* Where this plate is between plan and product */}
          <div aria-hidden className="flex items-center gap-3 font-mono text-[10px] tracking-[0.16em] uppercase">
            <span className={p < 0.5 ? "text-fg" : "text-fg-dim"}>Sketch</span>
            <span className="relative h-px flex-1 bg-line-strong">
              <span className="absolute inset-y-0 left-0 bg-cobalt" style={{ width: `${p * 100}%` }} />
              <span
                className="absolute top-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-cobalt shadow-[0_0_10px_rgb(77_107_255/0.8)]"
                style={{ left: `${p * 100}%` }}
              />
            </span>
            <span className={p >= 0.5 ? "text-fg" : "text-fg-dim"}>Shipped</span>
          </div>
        </div>
      </div>
    </article>
  );
}
