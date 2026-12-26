"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

import { useMotionPaused } from "@/lib/motion-pref";
import { featuredProjects } from "@/lib/projects";
import { site } from "@/lib/site";

/**
 * Direction H: a step sequencer. The portfolio is an instrument panel: each
 * product is a pattern bank, its result glows on a segmented readout, and the
 * sixteen-step row is how every product was made, quartered Plan, Build, Test,
 * Ship. A chase light runs the row; pressing a step jumps the light there and
 * shows what that phase meant for the product in the bank. Lit LEDs are the
 * only glow; everything else is silkscreen on a charcoal panel.
 */

const PANEL = "#242528";
const PANEL_HI = "#2E2F33";
const SILK = "#E9E6DF";
const DIM = "#9A988F";
const LED = "#FF3B2F";
const LED_OFF = "#2A1412";
const QUARTERS = [
  { name: "Plan", key: "#E0442B" },
  { name: "Build", key: "#F08A24" },
  { name: "Test", key: "#F2C230" },
  { name: "Ship", key: "#EDE8DA" },
];

const silk = { fontFamily: "var(--font-familjen)" } as const;

/* ------------------------------------------------------- segmented readout */

const SEG: Record<string, string> = {
  "0": "abcdef", "1": "bc", "2": "abged", "3": "abgcd", "4": "fgbc",
  "5": "afgcd", "6": "afgedc", "7": "abc", "8": "abcdefg", "9": "abcdfg", "-": "g",
};
const RECT: Record<string, [number, number, number, number]> = {
  a: [8, 0, 24, 6], b: [34, 7, 6, 25], c: [34, 38, 6, 25], d: [8, 64, 24, 6],
  e: [0, 38, 6, 25], f: [0, 7, 6, 25], g: [8, 32, 24, 6],
};

function Glyph({ c }: { c: string }) {
  if (c in SEG) {
    return (
      <svg viewBox="-2 -2 44 74" className="h-full w-auto -skew-x-6" aria-hidden>
        {Object.entries(RECT).map(([s, [x, y, w, h]]) => (
          <rect key={s} x={x} y={y} width={w} height={h} rx={2.5} fill={SEG[c].includes(s) ? LED : LED_OFF} style={SEG[c].includes(s) ? { filter: `drop-shadow(0 0 4px ${LED})` } : undefined} />
        ))}
      </svg>
    );
  }
  // Symbols the seven segments cannot spell, drawn in the same lamp
  const on = { fill: LED, style: { filter: `drop-shadow(0 0 4px ${LED})` } };
  return (
    <svg viewBox="-2 -2 44 74" className="h-full w-auto -skew-x-6" aria-hidden>
      {c === "+" && (
        <>
          <rect x={8} y={32} width={24} height={6} rx={2.5} {...on} />
          <rect x={17} y={23} width={6} height={24} rx={2.5} {...on} />
        </>
      )}
      {c === "%" && (
        <>
          <rect x={2} y={8} width={10} height={10} rx={2} {...on} />
          <rect x={28} y={52} width={10} height={10} rx={2} {...on} />
          <rect x={17} y={4} width={6} height={64} rx={2.5} transform="rotate(28 20 35)" {...on} />
        </>
      )}
      {c === "/" && <rect x={17} y={4} width={6} height={64} rx={2.5} transform="rotate(24 20 35)" {...on} />}
      {c === "," && <rect x={14} y={58} width={7} height={14} rx={2.5} transform="rotate(20 18 64)" {...on} />}
    </svg>
  );
}

function Readout({ value }: { value: string }) {
  const chars = value.replace(/[^0-9+%/,-]/g, "").split("");
  return (
    <div className="flex h-[64px] items-center gap-1.5 rounded-[6px] px-4 ipad:h-[84px]" style={{ background: "#120909", boxShadow: "inset 0 2px 10px rgb(0 0 0 / 0.7)" }}>
      {chars.map((c, k) => (
        <span key={k} className={c === "," ? "-mx-1.5 h-full w-[18px] py-2" : "h-full py-2"}>
          <Glyph c={c} />
        </span>
      ))}
    </div>
  );
}

/* ---------------------------------------------------------------- the panel */

export function Sequencer() {
  const still = useMotionPaused();
  const banks = featuredProjects;
  const [bank, setBank] = useState(0);
  const [step, setStep] = useState(0);
  const [running, setRunning] = useState(true);
  const p = banks[bank];

  // The chase light: one step per beat at 112 bpm in sixteenths, roughly.
  useEffect(() => {
    if (still || !running) return;
    const id = setInterval(() => setStep((s) => (s + 1) % 16), 535);
    return () => clearInterval(id);
  }, [still, running]);

  const phase = Math.floor(step / 4);
  const notes = [
    { label: "Plan", text: p.role },
    { label: "Build", text: p.stack.slice(0, 4).join(", ") },
    { label: "Test", text: p.highlights[0] },
    { label: "Ship", text: `Live at ${p.domain}` },
  ];

  return (
    <div className="min-h-dvh overflow-x-clip p-3 ipad:p-6" style={{ background: "#151517", color: SILK, fontFamily: "var(--font-hanken)" }}>
      <div className="mx-auto flex max-w-[1400px] flex-col rounded-[14px] p-5 ipad:p-8" style={{ background: PANEL, boxShadow: "inset 0 1px 0 rgb(255 255 255 / 0.06), 0 30px 60px -30px rgb(0 0 0 / 0.8)" }}>
        {/* Top strip: maker's mark and the readout */}
        <header className="flex flex-wrap items-start justify-between gap-6">
          <div>
            <h1 className="text-[44px] leading-[0.9] font-bold tracking-[-0.01em] uppercase ipad:text-[72px]" style={silk}>
              {site.name}
            </h1>
            <p className="mt-3 text-[13px] font-semibold tracking-[0.16em] uppercase" style={{ ...silk, color: DIM }}>
              Full-stack + AI developer · product sequencer
            </p>
          </div>
          <div className="flex flex-col items-end gap-2">
            <Readout value={p.headline.value} />
            <p className="text-[12px] font-semibold tracking-[0.14em] uppercase" style={{ ...silk, color: DIM }}>
              Result · {p.headline.label}
            </p>
          </div>
        </header>

        {/* Middle: the display and the pattern banks */}
        <div className="mt-6 grid gap-6 desktop-sm:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
          <div className="rounded-[10px] p-2" style={{ background: "#0E0F10", boxShadow: "inset 0 2px 12px rgb(0 0 0 / 0.8)" }}>
            <a href={p.url} target="_blank" rel="noopener noreferrer" aria-label={`Open ${p.name} live`} className="group relative block aspect-[16/10] overflow-hidden rounded-[6px]">
              <Image key={p.slug} src={p.image} alt={`${p.name}, the live product`} fill priority sizes="(min-width: 1024px) 55vw, 100vw" className="object-cover object-top" />
            </a>
          </div>

          <div className="flex flex-col">
            <p className="text-[12px] font-semibold tracking-[0.16em] uppercase" style={{ ...silk, color: DIM }}>
              Pattern bank
            </p>
            <div role="radiogroup" aria-label="Product" className="mt-3 grid grid-cols-4 gap-3">
              {banks.map((b, k) => {
                const on = k === bank;
                return (
                  <button
                    key={b.slug}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    onClick={() => setBank(k)}
                    className="flex flex-col items-center gap-2"
                  >
                    <span aria-hidden className="size-2.5 rounded-full" style={{ background: on ? LED : LED_OFF, boxShadow: on ? `0 0 8px ${LED}` : undefined }} />
                    <span
                      className="grid aspect-square w-full place-items-center rounded-[6px] text-[22px] font-bold transition-transform active:translate-y-0.5"
                      style={{ ...silk, background: on ? "#4A4B50" : PANEL_HI, boxShadow: "inset 0 -3px 0 rgb(0 0 0 / 0.35), inset 0 1px 0 rgb(255 255 255 / 0.08)" }}
                    >
                      {"ABCD"[k]}
                    </span>
                    <span className="text-center text-[11px] leading-tight font-semibold uppercase" style={{ ...silk, color: on ? SILK : DIM }}>
                      {b.name}
                    </span>
                  </button>
                );
              })}
            </div>

            <h2 className="mt-6 text-[34px] leading-none font-bold uppercase" style={silk}>
              {p.name}
            </h2>
            <p className="mt-2 text-[15px] leading-relaxed" style={{ color: DIM }}>
              {p.summary}
            </p>

            <div className="mt-auto flex flex-wrap gap-3 pt-6">
              <a href={p.url} target="_blank" rel="noopener noreferrer" className="inline-flex h-11 items-center rounded-[6px] px-4 text-[15px] font-bold text-white active:translate-y-px" style={{ background: "#D8392A", boxShadow: "inset 0 -3px 0 rgb(0 0 0 / 0.25)" }}>
                Open it live
              </a>
              <a href={p.repo} target="_blank" rel="noopener noreferrer" className="inline-flex h-11 items-center rounded-[6px] px-4 text-[15px] font-semibold hover:brightness-125" style={{ background: PANEL_HI }}>
                Source
              </a>
              <Link href={`/work/${p.slug}`} className="inline-flex h-11 items-center rounded-[6px] px-4 text-[15px] font-semibold hover:brightness-125" style={{ background: PANEL_HI }}>
                Read the build
              </Link>
              <a href={`mailto:${site.email}`} className="inline-flex h-11 items-center rounded-[6px] px-4 text-[15px] font-semibold underline-offset-4 hover:underline">
                Email me
              </a>
            </div>
          </div>
        </div>

        {/* The step row */}
        <section aria-label="How it was made" className="mt-8">
          <div className="flex items-center justify-between gap-4">
            <p className="text-[12px] font-semibold tracking-[0.16em] uppercase" style={{ ...silk, color: DIM }}>
              Step · how {p.name} was made
            </p>
            <button
              type="button"
              onClick={() => setRunning((r) => !r)}
              aria-pressed={running && !still}
              disabled={still}
              className="inline-flex items-center gap-2 rounded-[5px] px-3 py-1.5 text-[12px] font-bold tracking-[0.14em] uppercase disabled:opacity-50"
              style={{ ...silk, background: PANEL_HI }}
            >
              <span aria-hidden className="size-2 rounded-full" style={{ background: running && !still ? LED : LED_OFF }} />
              {running && !still ? "Stop" : "Run"}
            </button>
          </div>

          <div className="mt-3 grid grid-cols-16 gap-1 ipad:gap-2" style={{ gridTemplateColumns: "repeat(16, minmax(0, 1fr))" }}>
            {Array.from({ length: 16 }, (_, k) => {
              const q = QUARTERS[Math.floor(k / 4)];
              const now = k === step;
              return (
                <button
                  key={k}
                  type="button"
                  onClick={() => {
                    setStep(k);
                    setRunning(false);
                  }}
                  aria-label={`Step ${k + 1}, ${q.name}`}
                  aria-current={now ? "step" : undefined}
                  className="flex flex-col items-center gap-1.5"
                >
                  <span aria-hidden className="size-2 rounded-full transition-none" style={{ background: now ? LED : LED_OFF, boxShadow: now ? `0 0 10px ${LED}` : undefined }} />
                  <span
                    aria-hidden
                    className="h-12 w-full rounded-[4px] transition-transform active:translate-y-0.5 ipad:h-16"
                    style={{ background: q.key, opacity: now ? 1 : 0.82, boxShadow: "inset 0 -4px 0 rgb(0 0 0 / 0.28), inset 0 1px 0 rgb(255 255 255 / 0.35)" }}
                  />
                  <span aria-hidden className="text-[10px] font-bold tabular-nums" style={{ ...silk, color: DIM }}>
                    {k + 1}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-3 grid grid-cols-1 gap-3 ipad:grid-cols-4">
            {notes.map((n, k) => {
              const on = k === phase;
              return (
                <div key={n.label} className="border-t-2 pt-2" style={{ borderColor: QUARTERS[k].key, opacity: on ? 1 : 0.55 }}>
                  <p className="text-[13px] font-bold tracking-[0.14em] uppercase" style={silk}>
                    {n.label}
                  </p>
                  <p className="mt-1 text-[14px] leading-snug">{n.text}</p>
                </div>
              );
            })}
          </div>
        </section>

        <p className="mt-8 border-t pt-4 text-[13px]" style={{ borderColor: "#38393D", color: DIM }}>
          {site.recognition.map((r) => `${r.title}, ${r.detail.toLowerCase()}`).join(" · ")}
        </p>
      </div>
    </div>
  );
}
