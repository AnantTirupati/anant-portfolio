import { evolvePath, getBoundingBox, getLength, getPointAtLength } from "@remotion/paths";
import { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Easing, interpolate, random, useCurrentFrame } from "remotion";

import { ROLE_GLYPHS } from "./role-glyphs";
import { NAME_LINE } from "./script-glyphs";

/**
 * Intro motion graphic.
 *   1. Dot field: a fine grid of dots pulses, then an implosion wave sweeps
 *      them from the edges into the pen nib as tapered light streaks.
 *   2. Impact: the nib charges and rings once; the overlay reveals the tunnel.
 *   3. Anant's name is written freehand from that nib, a glowing pen tip
 *      tracing each letter.
 *   4. ASCII translation: each letter glitches into a scrambling ASCII glyph,
 *      flies to its slot, and the line decodes left to right into
 *      "Full-stack AI developer" in Bricolage Grotesque (the site's display
 *      face, cobalt gradient) behind a terminal cursor.
 *   5. Warp: the line rushes at the camera and streaks fly outward, then the
 *      overlay cuts straight to the site (see intro-overlay.tsx).
 * Driven only by useCurrentFrame() + interpolate(), so it plays identically in
 * the in-page <Player> and in a rendered video.
 */

export const INTRO_FPS = 30;
export const INTRO_WIDTH = 1600;
export const INTRO_HEIGHT = 900;

const CX = INTRO_WIDTH / 2;
const CY = INTRO_HEIGHT / 2;

/**
 * Intro theme. Light = white stage with ink/cobalt marks; flip to false for the
 * original dark stage. The overlay reads INTRO_THEME for its own colours.
 */
export const INTRO_LIGHT = true;

const DARK = {
  stage: "#07080B",
  ink: "#F4F6FF", // resolved text, name gradient start, hot streaks
  accent: "#4D6BFF", // cursor, pen halo, converting strokes
  soft: "#93A6FF", // streaks, outlines, scrambling glyphs
  penCore: "#F4F6FF",
  dot: "#93A6FF",
  dotDeep: "#4D6BFF",
  role: ["#F4F6FF", "#93A6FF", "#4D6BFF"], // decoded line gradient
};
const LIGHT = {
  stage: "#FBFCFF",
  ink: "#0F1638",
  accent: "#4D6BFF",
  soft: "#4D6BFF",
  penCore: "#FFFFFF",
  dot: "#4D6BFF",
  dotDeep: "#2335B0",
  role: ["#2335B0", "#4D6BFF", "#8EA2FF"],
};
export const INTRO_THEME = INTRO_LIGHT ? LIGHT : DARK;
const T = INTRO_THEME;
const MONO = "var(--font-geist-mono), ui-monospace, monospace";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const EASE_OUT = Easing.bezier(0.22, 1, 0.36, 1);
const EASE_IN_OUT = Easing.bezier(0.65, 0, 0.35, 1);
const EASE_WRITE = Easing.bezier(0.45, 0, 0.25, 1);

/* ------------------------------------------------------------------ timing */

/** Frame the dot wave lands in the nib. The overlay reveals the tunnel here. */
export const INTRO_IMPACT = 27;
const IMPACT = INTRO_IMPACT;

const NAME_START = 32;
const NAME_STAGGER = 4;
const NAME_DRAW = 15;
const NAME_DONE = NAME_START + NAME_STAGGER * (NAME_LINE.glyphs.length - 1) + NAME_DRAW; // 95

const DECODE_START = NAME_DONE + 8; // letters start breaking into ASCII
const CONVERT_STAGGER = 0.9;
const TRAVEL = 14;
const RESOLVE_START = DECODE_START + 24; // left-to-right decode begins
const RESOLVE_STEP = 1.5;

const ROLE_TEXT = ROLE_GLYPHS.text;
const RESOLVE_END = RESOLVE_START + RESOLVE_STEP * (ROLE_TEXT.length - 1);

/** Frame the warp starts: the overlay speeds the tunnel up from here. */
export const INTRO_WARP_START = Math.round(RESOLVE_END) + 10;
const WARP_LEN = 11; // short and fast, then the overlay cuts to the site
export const INTRO_DURATION = INTRO_WARP_START + WARP_LEN;

/* ------------------------------------------------------------------ storm */

/** Warp streaks (outward burst at the end). */
const DOTS = Array.from({ length: 180 }, (_, k) => {
  const angle = random(`a${k}`) * Math.PI * 2;
  return {
    angle,
    r0: 900 + random(`r${k}`) * 520,
    delay: random(`d${k}`) * 15,
    dur: 9 + random(`t${k}`) * 9,
    width: 1.2 + random(`w${k}`) * 2.4,
    hot: random(`h${k}`) > 0.72,
  };
});
type Dot = (typeof DOTS)[number];

/** Outward: bursts from the centre for the warp. */
const dotOut = (dot: Dot, p: number) => {
  const e = Math.pow(Math.min(Math.max(p, 0), 1), 1.8);
  const r = 40 + dot.r0 * e;
  return [CX + Math.cos(dot.angle) * r, CY + Math.sin(dot.angle) * r * 0.62] as const;
};

/* ----------------------------------------------------------------- name */

const [VB_X, VB_Y, VB_W, VB_H] = NAME_LINE.viewBox.split(" ").map(Number);
const NAME_SCALE = 1150 / VB_W;
const NAME_TX = CX - (VB_X + VB_W / 2) * NAME_SCALE;
const NAME_TY = CY - (VB_Y + VB_H / 2) * NAME_SCALE;

const NAME = NAME_LINE.glyphs.map((g, i) => {
  const bb = getBoundingBox(g.d);
  return {
    ...g,
    len: getLength(g.d),
    // glyph centre and height in composition pixels, where its ASCII twin starts
    cx: NAME_TX + ((bb.x1 + bb.x2) / 2) * NAME_SCALE,
    cy: NAME_TY + ((bb.y1 + bb.y2) / 2) * NAME_SCALE,
    h: (bb.y2 - bb.y1) * NAME_SCALE,
    convert: DECODE_START + i * CONVERT_STAGGER,
    jitter: (random(`gj${i}`) - 0.5) * 18,
  };
});

/** Where the pen touches down: the first point of the first letter. */
const NIB_LOCAL = getPointAtLength(NAME[0].d, 0) ?? { x: VB_X, y: VB_Y + VB_H / 2 };
const NIB = { x: NAME_TX + NIB_LOCAL.x * NAME_SCALE, y: NAME_TY + NIB_LOCAL.y * NAME_SCALE };

/* ------------------------------------------------------------- dot field */

/**
 * The opening: a fine grid of dots (the site's dot motif: particle sphere,
 * Tetris, the cube) pulses, then an implosion wave sweeps them from the edges
 * into the centre as tapered light streaks. Everything lands on IMPACT: the
 * core charges, flashes and rings once, then a single lightning dart arcs from
 * the centre to the pen nib, which starts writing the name.
 */
const GRID = 32;
const CORE = { x: CX, y: CY };
const D_MAX = Math.hypot(CX, CY);

/** The dart: centre → nib along a shallow arc, landing as the pen starts. */
const DART_START = IMPACT + 1;
const DART_END = NAME_START;
const DART_CTRL = { x: (CORE.x + NIB.x) / 2, y: Math.min(CORE.y, NIB.y) - 150 };
const dartAt = (t: number) => {
  const c = Math.min(Math.max(t, 0), 1);
  const u = 1 - c;
  return {
    x: u * u * CORE.x + 2 * u * c * DART_CTRL.x + c * c * NIB.x,
    y: u * u * CORE.y + 2 * u * c * DART_CTRL.y + c * c * NIB.y,
  };
};
const smooth = (t: number) => {
  const c = Math.min(Math.max(t, 0), 1);
  return c * c * (3 - 2 * c);
};

const FIELD = (() => {
  const out = [];
  let k = 0;
  for (let y = GRID / 2; y < INTRO_HEIGHT; y += GRID) {
    for (let x = GRID / 2; x < INTRO_WIDTH; x += GRID) {
      const x0 = x + (random(`fx${k}`) - 0.5) * 6;
      const y0 = y + (random(`fy${k}`) - 0.5) * 6;
      const d = Math.hypot(x0 - CORE.x, y0 - CORE.y);
      const dn = d / D_MAX;
      // Outer dots leave first and travel longest, so a front sweeps inward
      // and every dot lands within a few frames of IMPACT.
      const dur = 5 + dn * 10 + random(`fd${k}`) * 2;
      const arrive = IMPACT - random(`fa${k}`) * 3.5;
      // Fade toward the composition edges so letterboxing never shows a hard edge.
      const edge = smooth(Math.min(x0, INTRO_WIDTH - x0, y0, INTRO_HEIGHT - y0) / 90);
      out.push({
        x0,
        y0,
        d,
        dn,
        a0: Math.atan2(y0 - CORE.y, x0 - CORE.x),
        start: arrive - dur,
        dur,
        swirl: 0.35 + random(`fs${k}`) * 0.35,
        lead: random(`fl${k}`) > 0.86,
        deep: random(`fc${k}`) > 0.7,
        edge,
      });
      k++;
    }
  }
  return out;
})();

const hexRgb = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return `${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}`;
};
const DOT_RGB = hexRgb(T.dot);
const DEEP_RGB = hexRgb(T.dotDeep);
const CORE_RGB = hexRgb(T.penCore);
const CANVAS_SCALE = 2;

function drawField(ctx: CanvasRenderingContext2D, frame: number) {
  ctx.setTransform(CANVAS_SCALE, 0, 0, CANVAS_SCALE, 0, 0);
  ctx.clearRect(0, 0, INTRO_WIDTH, INTRO_HEIGHT);

  for (const dot of FIELD) {
    // Grid reveals outward from the nib, then a pulse runs inward through it.
    const appear = smooth((frame - dot.dn * 6) / 4);
    if (appear <= 0) continue;
    const rgb = dot.deep ? DEEP_RGB : DOT_RGB;

    if (frame < dot.start) {
      const band = Math.pow(Math.max(0, Math.cos(dot.dn * 11 + frame * 0.6)), 8);
      const a = appear * dot.edge * (0.2 + 0.55 * band);
      ctx.fillStyle = `rgba(${rgb}, ${a})`;
      ctx.beginPath();
      ctx.arc(dot.x0, dot.y0, 1.25 + 0.9 * band, 0, Math.PI * 2);
      ctx.fill();
      continue;
    }

    const p = (frame - dot.start) / dot.dur;
    if (p >= 1) continue; // absorbed into the nib

    const at = (q: number) => {
      const e = Math.pow(Math.min(Math.max(q, 0), 1), 2.4);
      const r = dot.d * (1 - e);
      const a = dot.a0 + dot.swirl * e;
      return [CORE.x + Math.cos(a) * r, CORE.y + Math.sin(a) * r] as const;
    };
    const e = Math.pow(p, 2.4);
    const [hx, hy] = at(p);
    const [tx, ty] = at(p - (dot.lead ? 0.32 : 0.2));
    const w = (1.2 + 1.7 * e) * (dot.lead ? 1.3 : 1);
    // Streaks thin out as they are absorbed, so the core never clots.
    const absorb = 1 - 0.75 * smooth((p - 0.72) / 0.28);
    const alpha = dot.edge * absorb * (dot.lead ? 0.95 : 0.5 + 0.35 * e);
    const dx = hx - tx;
    const dy = hy - ty;
    const len = Math.hypot(dx, dy);

    if (len < 0.8) {
      ctx.fillStyle = `rgba(${rgb}, ${alpha})`;
      ctx.beginPath();
      ctx.arc(hx, hy, w / 2, 0, Math.PI * 2);
      ctx.fill();
      continue;
    }

    // Tapered streak: a point at the tail widening to a round head.
    const nx = (-dy / len) * (w / 2);
    const ny = (dx / len) * (w / 2);
    const g = ctx.createLinearGradient(tx, ty, hx, hy);
    g.addColorStop(0, `rgba(${rgb}, 0)`);
    g.addColorStop(1, `rgba(${dot.lead ? DEEP_RGB : rgb}, ${alpha})`);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.lineTo(hx + nx, hy + ny);
    ctx.arc(hx, hy, w / 2, Math.atan2(ny, nx), Math.atan2(ny, nx) + Math.PI, true);
    ctx.closePath();
    ctx.fill();
  }

  // The core charges as the streaks arrive…
  // (and hands its energy to the dart, so the core empties as the dart leaves)
  const charge = interpolate(frame, [IMPACT - 10, IMPACT, DART_START + 3], [0, 1, 0], {
    ...clamp,
    easing: Easing.inOut(Easing.quad),
  });
  // …and releases once on impact.
  const flash = interpolate(frame, [IMPACT, IMPACT + 2, IMPACT + 6], [0, 1, 0], clamp);
  const bloomR = 14 + 36 * charge + 90 * flash;
  const bloomA = 0.45 * charge * (1 - flash) + 0.6 * flash;
  if (bloomA > 0.01) {
    const g = ctx.createRadialGradient(CORE.x, CORE.y, 0, CORE.x, CORE.y, bloomR);
    g.addColorStop(0, `rgba(${CORE_RGB}, ${bloomA})`);
    g.addColorStop(0.25, `rgba(${DOT_RGB}, ${bloomA * 0.8})`);
    g.addColorStop(1, `rgba(${DOT_RGB}, 0)`);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(CORE.x, CORE.y, bloomR, 0, Math.PI * 2);
    ctx.fill();
  }

  // Two thin shockwave rings.
  for (const [delay, peak] of [[0, 0.6], [4, 0.28]] as const) {
    const q = interpolate(frame, [IMPACT + delay, IMPACT + delay + 16], [0, 1], clamp);
    if (q <= 0 || q >= 1) continue;
    const r = 8 + 520 * EASE_OUT(q);
    ctx.strokeStyle = `rgba(${DOT_RGB}, ${peak * (1 - q)})`;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(CORE.x, CORE.y, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Lightning dart: the charge leaves the core and arcs to the pen nib.
  const t = interpolate(frame, [DART_START, DART_END], [0, 1], { ...clamp, easing: EASE_IN_OUT });
  if (t > 0 && frame <= DART_END) {
    const steps = 18;
    const tail = Math.max(0, t - 0.45);
    for (let i = 0; i < steps; i++) {
      const a = dartAt(tail + ((t - tail) * i) / steps);
      const b = dartAt(tail + ((t - tail) * (i + 1)) / steps);
      const k = (i + 1) / steps;
      ctx.strokeStyle = `rgba(${DEEP_RGB}, ${0.9 * k})`;
      ctx.lineWidth = 0.8 + 3.6 * k;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }
    const head = dartAt(t);
    const g = ctx.createRadialGradient(head.x, head.y, 0, head.x, head.y, 34);
    g.addColorStop(0, `rgba(${CORE_RGB}, 0.95)`);
    g.addColorStop(0.3, `rgba(${DOT_RGB}, 0.6)`);
    g.addColorStop(1, `rgba(${DOT_RGB}, 0)`);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(head.x, head.y, 34, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** Frame-driven canvas: draws the field for the current frame only. */
const DotField: React.FC<{ frame: number }> = ({ frame }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const ctx = ref.current?.getContext("2d");
    if (ctx) drawField(ctx, frame);
  }, [frame]);
  return (
    <canvas
      ref={ref}
      width={INTRO_WIDTH * CANVAS_SCALE}
      height={INTRO_HEIGHT * CANVAS_SCALE}
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
    />
  );
};

/* ------------------------------------------------------------ ascii line */

/** Decoded line: Bricolage glyphs laid out with real spacing, as wide as the name. */
const ROLE_SCALE = 1150 / ROLE_GLYPHS.width;
const ROLE_X0 = CX - (ROLE_GLYPHS.width * ROLE_SCALE) / 2;
const ROLE_BASE = CY - ((ROLE_GLYPHS.top + ROLE_GLYPHS.bottom) / 2) * ROLE_SCALE;
const FONT = Math.round(-ROLE_GLYPHS.top * ROLE_SCALE); // scramble glyph size = cap height
const POOL = "#$%&*+-/<=>?@[]^_{}~|01ABXZ";

/** Each name letter lands in a non-space slot, spread across the new line. */
const NON_SPACE = ROLE_TEXT.split("").flatMap((c, j) => (c === " " ? [] : [j]));
const SOURCE_OF = new Map<number, number>(
  NAME.map((_, i) => [NON_SPACE[Math.round((i * (NON_SPACE.length - 1)) / (NAME.length - 1))], i]),
);

const SLOTS = ROLE_TEXT.split("").map((ch, j) => ({
  ch,
  x: ROLE_X0 + ROLE_GLYPHS.chars[j].cx * ROLE_SCALE,
  d: ROLE_GLYPHS.chars[j].d,
  from: SOURCE_OF.get(j) ?? -1,
  spawn: DECODE_START + 5 + random(`sp${j}`) * 12,
  resolve: RESOLVE_START + j * RESOLVE_STEP,
}));

const scramble = (j: number, frame: number) =>
  POOL[Math.floor(random(`c${j}-${Math.floor(frame / 2)}`) * POOL.length)];

/* ------------------------------------------------------------ composition */

export const IntroSignature: React.FC = () => {
  const frame = useCurrentFrame();

  // Pen tip on whichever letter is being written
  let tip: { x: number; y: number } | null = null;
  const written = NAME.map((g, i) => {
    const begin = NAME_START + i * NAME_STAGGER;
    const p = interpolate(frame, [begin, begin + NAME_DRAW], [0, 1], { ...clamp, easing: EASE_WRITE });
    if (p > 0 && p < 1) {
      const pt = getPointAtLength(g.d, g.len * p);
      if (pt) tip = { x: pt.x, y: pt.y };
    }
    return p;
  });
  // The dart lands on the nib as the first stroke begins.
  if (!tip && frame === NAME_START) tip = { x: NIB_LOCAL.x, y: NIB_LOCAL.y };
  const penTip = tip as { x: number; y: number } | null;

  const warp = interpolate(frame, [INTRO_WARP_START, INTRO_WARP_START + WARP_LEN], [0, 1], {
    ...clamp,
    easing: Easing.in(Easing.cubic),
  });
  const warpScale = 1 + warp * 2.2;

  const resolving = frame >= RESOLVE_START && frame < INTRO_WARP_START;
  const cursorSlot = Math.min(
    ROLE_TEXT.length,
    Math.max(0, Math.floor((frame - RESOLVE_START) / RESOLVE_STEP) + 1),
  );
  const cursorOn = resolving && (frame < RESOLVE_END + 1 || Math.floor(frame / 5) % 2 === 0);

  return (
    <AbsoluteFill>
      {/* 1–2. Dot field implodes into the core, which flashes, rings and darts to the nib */}
      {frame <= DART_END + 18 && <DotField frame={frame} />}

      <svg viewBox={`0 0 ${INTRO_WIDTH} ${INTRO_HEIGHT}`} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <defs>
          <filter id="intro-glow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="4" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <linearGradient id="role-fill" gradientUnits="userSpaceOnUse" x1={ROLE_X0} x2={ROLE_X0 + 1150} y1="0" y2="0">
            <stop offset="0%" stopColor={T.role[0]} />
            <stop offset="55%" stopColor={T.role[1]} />
            <stop offset="100%" stopColor={T.role[2]} />
          </linearGradient>
          <linearGradient id="name-fill" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0%" stopColor={T.ink} />
            <stop offset="100%" stopColor={INTRO_LIGHT ? T.accent : T.soft} />
          </linearGradient>
        </defs>

        {/* 3. Name, written freehand; each letter glitches out when it converts */}
        {frame < DECODE_START + NAME.length + 3 && (
          <g transform={`translate(${NAME_TX} ${NAME_TY}) scale(${NAME_SCALE})`}>
            {NAME.map((g, i) => {
              if (written[i] <= 0 || frame >= g.convert + 2) return null;
              const glitch = interpolate(frame, [g.convert - 2, g.convert - 1, g.convert, g.convert + 1, g.convert + 2], [1, 0.25, 0.9, 0.3, 0], clamp);
              const shift = frame >= g.convert - 2 ? g.jitter : 0;
              const { strokeDasharray, strokeDashoffset } = evolvePath(written[i], g.d);
              const begin = NAME_START + i * NAME_STAGGER;
              const fill = interpolate(frame, [begin + NAME_DRAW - 3, begin + NAME_DRAW + 4], [0, 1], { ...clamp, easing: EASE_OUT });
              return (
                <path
                  key={i}
                  d={g.d}
                  transform={shift ? `translate(${shift / NAME_SCALE} 0)` : undefined}
                  opacity={glitch}
                  fill="url(#name-fill)"
                  fillOpacity={fill}
                  stroke={frame >= g.convert - 2 ? T.accent : T.soft}
                  strokeWidth={2.6}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeOpacity={1 - fill * 0.7}
                  strokeDasharray={strokeDasharray}
                  strokeDashoffset={strokeDashoffset}
                />
              );
            })}
            {penTip && (
              <g filter="url(#intro-glow)">
                <circle cx={penTip.x} cy={penTip.y} r={9} fill={T.accent} opacity={0.7} />
                <circle cx={penTip.x} cy={penTip.y} r={4} fill={T.penCore} />
              </g>
            )}
          </g>
        )}

        {/* 4. ASCII translation into the role line; 5. it rushes the camera */}
        {frame >= DECODE_START && (
          <g
            transform={`translate(${CX} ${CY}) scale(${warpScale}) translate(${-CX} ${-CY})`}
            opacity={1 - warp}
            style={{ fontFamily: MONO, fontWeight: 500 }}
          >
            {SLOTS.map((s, j) => {
              let x = s.x;
              let y = CY;
              let size = FONT;
              let alpha = 1;
              if (s.from >= 0) {
                const g = NAME[s.from];
                if (frame < g.convert) return null;
                const t = interpolate(frame, [g.convert, g.convert + TRAVEL], [0, 1], { ...clamp, easing: EASE_IN_OUT });
                x = g.cx + (s.x - g.cx) * t;
                y = g.cy + (CY - g.cy) * t;
                size = g.h * 0.8 + (FONT - g.h * 0.8) * t;
              } else {
                if (frame < s.spawn) return null;
                const pop = interpolate(frame, [s.spawn, s.spawn + 5], [0, 1], { ...clamp, easing: EASE_OUT });
                size = FONT * (0.5 + 0.5 * pop);
                alpha = pop;
              }
              const resolved = frame >= s.resolve;
              if (resolved && s.ch === " ") return null;
              if (resolved) {
                // Lock into the real display glyph: a quick drop-in with a glow.
                const k = interpolate(frame, [s.resolve, s.resolve + 4], [0, 1], { ...clamp, easing: EASE_OUT });
                return (
                  <path
                    key={j}
                    d={s.d}
                    transform={`translate(${ROLE_X0} ${ROLE_BASE - (1 - k) * 10}) scale(${ROLE_SCALE})`}
                    fill="url(#role-fill)"
                    opacity={0.35 + 0.65 * k}
                    filter={k < 1 ? "url(#intro-glow)" : undefined}
                  />
                );
              }
              return (
                <text
                  key={j}
                  x={x}
                  y={y}
                  fontSize={size}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill={T.soft}
                  opacity={alpha * 0.8}
                >
                  {scramble(j, frame)}
                </text>
              );
            })}
            {cursorOn && (
              <rect
                x={(cursorSlot < SLOTS.length ? SLOTS[cursorSlot].x : ROLE_X0 + 1150 + 24) - FONT * 0.22}
                y={CY - FONT * 0.62}
                width={FONT * 0.44}
                height={FONT * 1.24}
                rx={3}
                fill={T.accent}
                filter="url(#intro-glow)"
              />
            )}
          </g>
        )}

        {/* 5. Warp streaks bursting outward */}
        {frame >= INTRO_WARP_START && (
          <g filter="url(#intro-glow)">
            {DOTS.map((dot, k) => {
              const p = (frame - INTRO_WARP_START - dot.delay * 0.2) / (dot.dur * 0.55);
              if (p <= 0 || p >= 1) return null;
              const [x, y] = dotOut(dot, p);
              const [tx, ty] = dotOut(dot, p - 0.25);
              return (
                <line
                  key={k}
                  x1={tx}
                  y1={ty}
                  x2={x}
                  y2={y}
                  stroke={dot.hot ? T.dotDeep : T.dot}
                  strokeOpacity={0.8}
                  strokeWidth={dot.width * 1.2}
                  strokeLinecap="round"
                />
              );
            })}
          </g>
        )}
      </svg>

    </AbsoluteFill>
  );
};
