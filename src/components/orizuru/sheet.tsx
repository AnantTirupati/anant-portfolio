"use client";

import { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, animate, motion, useInView, useMotionValue, useMotionTemplate, useTransform } from "motion/react";

import { useIntroDone } from "@/components/personal/reveal";
import { useMotionPaused } from "@/lib/motion-pref";

import { CREASES, FOLD_WHITE, GOLD, SUMI, VERMILION, VERMILION_DEEP } from "./folds";

/* ---------------------------------------------------------------- washi */

/** Deterministic kozo fibres: short curved hairs at every angle, the same on every render. */
const FIBRES = (() => {
  let seed = 20261206;
  const rnd = () => ((seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296);
  return Array.from({ length: 140 }, () => {
    const x = rnd() * 400;
    const y = rnd() * 400;
    const a = rnd() * Math.PI * 2;
    const len = 10 + rnd() ** 2 * 70;
    const bend = (rnd() - 0.5) * len * 0.8;
    const ex = x + Math.cos(a) * len;
    const ey = y + Math.sin(a) * len;
    const cx = (x + ex) / 2 - Math.sin(a) * bend;
    const cy = (y + ey) / 2 + Math.cos(a) * bend;
    return { d: `M${x.toFixed(1)} ${y.toFixed(1)}Q${cx.toFixed(1)} ${cy.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`, w: 0.4 + rnd() * 0.9, o: 0.25 + rnd() * 0.55 };
  });
})();

/**
 * Kozo washi: a soft, even mottle of paper density with long pale fibres
 * lying in every direction, laid over a coloured field.
 */
export function Washi({ strength = 1, className = "" }: { strength?: number; className?: string }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg aria-hidden className={`pointer-events-none absolute inset-0 size-full ${className}`}>
      <filter id={`m${id}`} x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.022" numOctaves="3" seed="4" />
        <feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0.36 0 0 0 -0.12" />
      </filter>
      {/* the fibres tile at one fixed scale, so every field is the same paper */}
      <pattern id={`p${id}`} width="400" height="400" patternUnits="userSpaceOnUse">
        <g fill="none" stroke="#FFF6EC" strokeLinecap="round">
          {FIBRES.map((f, k) => (
            <path key={k} d={f.d} strokeWidth={f.w} strokeOpacity={f.o * 0.55} />
          ))}
        </g>
      </pattern>
      <g opacity={strength}>
        <rect width="100%" height="100%" filter={`url(#m${id})`} />
        <rect width="100%" height="100%" fill={`url(#p${id})`} />
      </g>
    </svg>
  );
}

/* ------------------------------------------------------------- creases */

const DASH = { valley: "5 4", mountain: "9 3 2 3" } as const;

type Line = [number, number, number, number];
const lineProps = (kind: "valley" | "mountain", stroke: string, width: number, opacity: number) => ({
  stroke,
  strokeWidth: width,
  strokeDasharray: DASH[kind],
  strokeOpacity: opacity,
  vectorEffect: "non-scaling-stroke" as const,
  strokeLinecap: "round" as const,
});

/**
 * The crane's crease pattern. `ghost` draws the whole pattern faintly; the
 * stages up to `stage` are drawn full on top, and the newest stage's lines
 * rise from their first end when `rise` is set.
 */
export function Creases({
  stage,
  rise = false,
  stroke = FOLD_WHITE,
  width = 1.4,
  opacity = 0.9,
  ghost = 0,
}: {
  stage: number;
  rise?: boolean;
  stroke?: string;
  width?: number;
  opacity?: number;
  ghost?: number;
}) {
  const draw = (lines: Line[], kind: "valley" | "mountain", key: string, props: ReturnType<typeof lineProps>) =>
    lines.map(([x1, y1, x2, y2], k) => <line key={`${key}-${k}`} {...props} x1={x1 * 100} y1={y1 * 100} x2={x2 * 100} y2={y2 * 100} />);
  return (
    <svg aria-hidden viewBox="0 0 100 100" className="pointer-events-none absolute inset-0 size-full" preserveAspectRatio="none">
      {ghost > 0 && CREASES.flatMap((c, s) => draw(c.lines, c.kind, `g${s}`, lineProps(c.kind, stroke, width, ghost)))}
      {CREASES.slice(0, stage + 1).flatMap((c, s) =>
        rise && s === stage
          ? c.lines.map(([x1, y1, x2, y2], k) => (
              <motion.line
                key={`${s}-${k}`}
                {...lineProps(c.kind, stroke, width, opacity)}
                x1={x1 * 100}
                y1={y1 * 100}
                initial={{ x2: x1 * 100, y2: y1 * 100 }}
                animate={{ x2: x2 * 100, y2: y2 * 100 }}
                transition={{ duration: 0.9, delay: k * 0.08, ease: [0.22, 1, 0.36, 1] }}
              />
            ))
          : draw(c.lines, c.kind, String(s), lineProps(c.kind, stroke, width, opacity)),
      )}
    </svg>
  );
}

/* --------------------------------------------------------------- crane */

/**
 * A standing orizuru, side-on: neck rising to a bent head, two wings, the
 * tail. Each facet is its own flat piece; shading is overlap, never gradient.
 */
export function Crane({ onVermilion = false, className = "" }: { onVermilion?: boolean; className?: string }) {
  const [front, back, deep, line] = onVermilion
    ? [FOLD_WHITE, "#E8DFD0", "#D9CDB9", VERMILION_DEEP]
    : [VERMILION, VERMILION_DEEP, "#8F2219", FOLD_WHITE];
  return (
    <svg viewBox="0 8 200 130" className={className} aria-hidden>
      <g strokeLinejoin="round" strokeWidth={1} stroke={line} strokeOpacity={0.55}>
        {/* back wing, leaning away */}
        <polygon points="88,101 74,24 115,97" fill={back} />
        {/* tail */}
        <polygon points="124,104 184,44 192,52 146,114" fill={back} />
        {/* body: two facets of one diamond */}
        <polygon points="60,112 104,94 104,132" fill={front} />
        <polygon points="104,94 148,112 104,132" fill={back} />
        {/* neck, and the head bent down at its tip */}
        <polygon points="58,114 20,44 34,40 84,104" fill={front} />
        <polygon points="20,44 4,68 36,44" fill={deep} />
        {/* front wing, with its inner facet */}
        <polygon points="95,104 148,20 130,105" fill={front} />
        <polygon points="95,104 148,20 117,74" fill={back} />
      </g>
    </svg>
  );
}

/**
 * The crane at icon size (36–60px): wings tall in the middle, the neck and
 * tail long and low on either side, the head bent down, so the profile reads
 * where the large faceted crane would turn into a crown.
 */
const MARK = {
  // one swept pair of wings leaning back toward the tail, so nothing fans out symmetrically
  backWing: "27,27 38,6 41,27",
  frontWing: "22,29 46,1 38,29",
  body: "13,31 30,25 47,31 30,37",
  // a thin neck rising steeply, with the head hooked forward and down
  neck: "13,32 7,7 10,6 21,29",
  head: "7,7 0,13 2,14 10,7",
  // the tail low and nearly level
  tail: "44,29 60,23 60,26 46,33",
};

export function CraneMark({ solid = true, onVermilion = false, className = "" }: { solid?: boolean; onVermilion?: boolean; className?: string }) {
  const [front, back, deep] = onVermilion ? [FOLD_WHITE, "#E8DFD0", "#D9CDB9"] : [VERMILION, VERMILION_DEEP, "#8F2219"];
  const fill = (c: string) => (solid ? c : "none");
  const stroke = solid ? "none" : SUMI;
  return (
    <svg viewBox="0 0 60 40" className={className} aria-hidden>
      <g stroke={stroke} strokeWidth={1.3} strokeLinejoin="round" vectorEffect="non-scaling-stroke">
        <polygon points={MARK.backWing} fill={fill(back)} vectorEffect="non-scaling-stroke" />
        <polygon points={MARK.tail} fill={fill(back)} vectorEffect="non-scaling-stroke" />
        <polygon points={MARK.body} fill={fill(front)} vectorEffect="non-scaling-stroke" />
        <polygon points={MARK.neck} fill={fill(front)} vectorEffect="non-scaling-stroke" />
        <polygon points={MARK.head} fill={fill(deep)} vectorEffect="non-scaling-stroke" />
        <polygon points={MARK.frontWing} fill={fill(front)} vectorEffect="non-scaling-stroke" />
      </g>
    </svg>
  );
}

/* ---------------------------------------------------- the folded form */

type Facet = { points: string; tone: "front" | "back" };
type Shape = { facets: Facet[]; lines: string[] };

/**
 * The paper as it stands after each fold, drawn like a fold diagram: the flat
 * square, the preliminary base, the bird base, the petal fold, the neck and
 * tail drawn up. The sixth is the crane itself.
 */
const SHAPES: Shape[] = [
  { facets: [{ points: "14,14 86,14 86,86 14,86", tone: "front" }], lines: ["14,14 86,86", "86,14 14,86"] },
  {
    facets: [
      { points: "50,10 86,50 50,90 14,50", tone: "front" },
      { points: "50,10 50,90 14,50", tone: "back" },
    ],
    lines: ["50,10 50,90", "32,30 50,90", "68,30 50,90"],
  },
  {
    facets: [
      { points: "50,4 68,48 50,96 32,48", tone: "front" },
      { points: "50,48 68,48 50,96", tone: "back" },
    ],
    lines: ["50,4 50,96", "32,48 68,48"],
  },
  {
    facets: [
      { points: "50,4 62,44 50,96 38,44", tone: "front" },
      { points: "50,44 62,44 50,96", tone: "back" },
      { points: "38,44 50,4 50,44", tone: "back" },
    ],
    lines: ["50,4 50,96", "38,44 62,44"],
  },
  {
    facets: [
      { points: "50,40 64,58 50,74 36,58", tone: "front" },
      { points: "38,60 14,12 46,56", tone: "back" },
      { points: "62,60 86,12 54,56", tone: "back" },
      { points: "50,40 64,58 50,74", tone: "back" },
    ],
    lines: ["50,40 50,74"],
  },
];

/** The folded form after a given fold: solid when it is the fold you are on, a line drawing otherwise. */
export function FoldShape({ stage, solid, className = "" }: { stage: number; solid: boolean; className?: string }) {
  if (stage >= SHAPES.length) return <CraneMark solid={solid} className={className} />;
  const s = SHAPES[stage];
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden>
      {s.facets.map((f) => (
        <polygon
          key={f.points}
          points={f.points}
          fill={solid ? (f.tone === "front" ? VERMILION : VERMILION_DEEP) : "none"}
          stroke={solid ? FOLD_WHITE : SUMI}
          strokeOpacity={solid ? 0.55 : 0.85}
          strokeWidth={1.2}
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      ))}
      {s.lines.map((l) => (
        <polyline key={l} points={l} fill="none" stroke={solid ? FOLD_WHITE : SUMI} strokeOpacity={0.6} strokeWidth={1} strokeDasharray="3 3" vectorEffect="non-scaling-stroke" />
      ))}
    </svg>
  );
}

/* ---------------------------------------------------------- the sheet */

const T = 0.5 * Math.tan(Math.PI / 8) * 100;
/** Where each fold's first crease begins on the sheet. */
const DOT_AT: React.CSSProperties[] = [
  { left: "50%", top: "50%" },
  { left: "50%", top: "0%" },
  { left: "50%", top: `${T}%` },
  { left: `${100 - T}%`, top: "50%" },
  { left: "0%", top: "50%" },
];

const LAST = CREASES.length - 1;

/**
 * The hero's sheet of vermilion washi, carrying the crane's whole crease
 * pattern faintly, with the chosen fold's creases raised on top. On arrival
 * (after the intro, once on screen) it takes one real fold, corner to corner,
 * showing the white back of the paper, then opens again. A small spatial view
 * at its corner shows the paper as folded so far. At the last fold the flat
 * sheet is gone: only the crane stands.
 */
export function Sheet({ stage }: { stage: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const still = useMotionPaused();
  const introDone = useIntroDone();
  const inView = useInView(ref, { once: true, margin: "0px 0px -20% 0px" });
  const angle = useMotionValue(0);
  const transform = useMotionTemplate`rotate3d(1, 1, 0, ${angle}deg)`;
  // the flap darkens as it turns away from the light, then brightens as its white back comes round
  const shade = useTransform(angle, [0, 80, 100, 176], [0, 0.28, 0.28, 0]);
  const [opened, setOpened] = useState(false);
  const [risen, setRisen] = useState(-1);

  useEffect(() => {
    if (opened) return;
    if (still) {
      setOpened(true);
      return;
    }
    if (!introDone || !inView) return;
    let cancelled = false;
    (async () => {
      await animate(angle, 176, { duration: 1.05, ease: [0.65, 0, 0.35, 1], delay: 0.25 });
      if (cancelled) return;
      await animate(angle, 0, { duration: 0.9, ease: [0.22, 1, 0.36, 1], delay: 0.35 });
      if (!cancelled) setOpened(true);
    })();
    return () => {
      cancelled = true;
    };
  }, [angle, inView, introDone, opened, still]);

  useEffect(() => {
    if (opened) setRisen(stage);
  }, [opened, stage]);

  const crane = opened && stage === LAST;
  const ease = [0.65, 0, 0.35, 1] as const;

  return (
    <div ref={ref} className="relative aspect-square w-full [perspective:1600px]">
      {/* the sheet: collapses into the crane at the last fold */}
      <motion.div
        className="absolute inset-0 overflow-hidden"
        style={{ background: VERMILION }}
        initial={false}
        animate={{ clipPath: crane ? "inset(46% 46% 46% 46%)" : "inset(0% 0% 0% 0%)", opacity: crane ? 0 : 1 }}
        transition={{ duration: still ? 0 : 0.7, ease }}
      >
        <Washi />
        {opened && <Creases stage={Math.min(stage, LAST - 1)} ghost={0.22} rise={!still && risen !== stage && !crane} />}
      </motion.div>

      {/* at the last fold the pattern stays behind as a ghost on the bare ground */}
      {crane && <Creases stage={-1} ghost={0.16} stroke={SUMI} width={1} />}

      {/* the flap that folds: front is vermilion, back is the white of the paper */}
      {!opened && (
        <motion.div className="absolute inset-0 [transform-style:preserve-3d]" style={{ transform }}>
          <div className="absolute inset-0 overflow-hidden [backface-visibility:hidden]" style={{ background: VERMILION, clipPath: "polygon(0 0, 100% 0, 100% 100%)" }}>
            <Washi />
            <motion.div className="absolute inset-0" style={{ background: "#3A0F0A", opacity: shade }} />
          </div>
          <div
            className="absolute inset-0 overflow-hidden [backface-visibility:hidden]"
            style={{ background: FOLD_WHITE, clipPath: "polygon(0 0, 0 100%, 100% 100%)", transform: "rotate3d(1, 1, 0, 180deg)" }}
          >
            <Washi strength={0.9} className="mix-blend-multiply" />
            <motion.div className="absolute inset-0" style={{ background: "#5A4A3A", opacity: shade }} />
          </div>
        </motion.div>
      )}

      {/* the gold dot marks where the current fold starts */}
      {opened && !crane && (
        <span
          aria-hidden
          className="absolute size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{ ...DOT_AT[Math.min(stage, DOT_AT.length - 1)], background: GOLD, boxShadow: `0 0 0 3px ${VERMILION}` }}
        />
      )}

      {/* the spatial view: the paper as folded so far, overlapping the sheet's corner */}
      {opened && !crane && stage > 0 && (
        <div className="absolute -bottom-5 -left-5 size-[30%] border p-2 ipad:-bottom-6 ipad:-left-6" style={{ background: FOLD_WHITE, borderColor: VERMILION }}>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={stage}
              className="size-full"
              initial={still ? false : { opacity: 0, rotateY: -70 }}
              animate={{ opacity: 1, rotateY: 0 }}
              exit={still ? undefined : { opacity: 0, rotateY: 70 }}
              transition={{ duration: 0.35, ease }}
            >
              <FoldShape stage={stage} solid className="size-full" />
            </motion.div>
          </AnimatePresence>
        </div>
      )}

      {/* the crane stands where the sheet was */}
      <AnimatePresence>
        {crane && (
          <motion.div
            className="absolute inset-[6%] grid place-items-center"
            initial={still ? false : { opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.6 }}
            transition={{ duration: still ? 0 : 0.8, ease: [0.22, 1, 0.36, 1], delay: still ? 0 : 0.35 }}
          >
            <Crane className="h-auto w-full" />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
