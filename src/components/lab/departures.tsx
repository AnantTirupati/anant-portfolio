"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";

import { useMotionPaused } from "@/lib/motion-pref";
import { projects, type Project } from "@/lib/projects";
import { site } from "@/lib/site";

/**
 * Direction G: a station departures board. Every product is a service on the
 * board: its number, its name, who it runs for, the result it posted and its
 * status. Split flaps settle letter by letter when the board updates. Picking
 * a row puts that service on the platform panel: the live product, the facts
 * and the way aboard. Amber flaps carry information, one green lamp means
 * live, and the actions are the only amber-filled surfaces.
 */

const NIGHT = "#0A0D12";
const HOUSING = "#14181E";
const FLAP = "#1C2128";
const FLAP_TOP = "#222830";
const AMBER = "#F6C445";
const WHITE = "#EEF0F2";
const DIM = "#8A919B";
const GREEN = "#3BD07A";

const flapFont = { fontFamily: "var(--font-antonio)" } as const;
const body = { fontFamily: "var(--font-hanken)" } as const;

const CHARS = " ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789,+%/-.";

/** Who each service runs for, drawn from its tagline. */
const RUNS_FOR: Record<string, string> = {
  nutrisafe: "FOOD SAFETY",
  roborumble: "ROBOTICS FEST",
  "ai-ppt-maker": "PRESENTATIONS",
  "leadgen-pro": "SALES TEAMS",
  kaiketsutech: "WORKSPACES",
  medbids: "PHARMACIES",
};

const CODE: Record<string, string> = {
  nutrisafe: "NS01",
  roborumble: "RR02",
  "ai-ppt-maker": "PP03",
  "leadgen-pro": "LG04",
  kaiketsutech: "KT05",
  medbids: "MB06",
};

/* --------------------------------------------------------------- split flap */

/**
 * One run of flaps showing `text`, padded to `width`. When text changes the
 * cells spin through the character drum and settle left to right.
 */
function Flaps({
  text,
  width,
  colour = AMBER,
  size = 30,
  still,
  delay = 0,
}: {
  text: string;
  width: number;
  colour?: string;
  size?: number | string;
  still: boolean;
  delay?: number;
}) {
  const target = text.toUpperCase().padEnd(width, " ").slice(0, width);
  const [shown, setShown] = useState(still ? target : " ".repeat(width));
  const frame = useRef<number | null>(null);

  useEffect(() => {
    if (still) {
      setShown(target);
      return;
    }
    let tick = 0;
    const settleAt = target.split("").map((_, k) => 4 + k * 1.2 + Math.random() * 3);
    let last = 0;
    const start = performance.now() + delay;
    const step = (t: number) => {
      if (t < start) {
        frame.current = requestAnimationFrame(step);
        return;
      }
      if (t - last < 42) {
        frame.current = requestAnimationFrame(step);
        return;
      }
      last = t;
      tick++;
      let done = true;
      const next = target
        .split("")
        .map((c, k) => {
          if (tick >= settleAt[k]) return c;
          done = false;
          return CHARS[(CHARS.indexOf(c) + Math.floor(settleAt[k] - tick) * 3 + CHARS.length) % CHARS.length];
        })
        .join("");
      setShown(next);
      if (!done) frame.current = requestAnimationFrame(step);
    };
    frame.current = requestAnimationFrame(step);
    return () => {
      if (frame.current) cancelAnimationFrame(frame.current);
    };
  }, [target, still, delay]);

  return (
    <span aria-hidden className="inline-flex gap-[2px]" style={{ ...flapFont, fontSize: size }}>
      {shown.split("").map((c, k) => (
        <span
          key={k}
          className="relative grid h-[1.24em] w-[0.7em] place-items-center overflow-hidden rounded-[2px] leading-none font-bold"
          style={{ background: `linear-gradient(${FLAP_TOP} 0 50%, ${FLAP} 50% 100%)`, color: colour }}
        >
          {c === " " ? " " : c}
          {/* the split between the two half-flaps */}
          <span className="absolute inset-x-0 top-1/2 h-px -translate-y-px" style={{ background: NIGHT }} />
        </span>
      ))}
    </span>
  );
}

/* -------------------------------------------------------------------- board */

function Clock({ still }: { still: boolean }) {
  const [t, setT] = useState("");
  useEffect(() => {
    const tick = () => {
      const d = new Date();
      setT(`${String(d.getHours()).padStart(2, "0")}${String(d.getMinutes()).padStart(2, "0")}`);
    };
    tick();
    const id = setInterval(tick, 15_000);
    return () => clearInterval(id);
  }, []);
  if (!t) return null;
  return (
    <span className="flex items-center gap-1" aria-label={`Local time ${t.slice(0, 2)}:${t.slice(2)}`}>
      <Flaps text={t.slice(0, 2)} width={2} colour={WHITE} size={24} still={still} />
      <span className="text-[22px] font-bold" style={{ ...flapFont, color: WHITE }}>
        :
      </span>
      <Flaps text={t.slice(2)} width={2} colour={WHITE} size={24} still={still} />
    </span>
  );
}

export function Departures() {
  const still = useMotionPaused();
  const services = useMemo(() => [...projects].sort((a, b) => Number(b.featured) - Number(a.featured)), []);
  const [sel, setSel] = useState<Project>(services[0]);
  const panel = useRef<HTMLElement>(null);

  const board = (p: Project) => {
    setSel(p);
    if (!window.matchMedia("(min-width: 64rem)").matches) {
      requestAnimationFrame(() => panel.current?.scrollIntoView({ behavior: still ? "instant" : "smooth", block: "start" }));
    }
  };

  return (
    <div className="min-h-dvh overflow-x-clip selection:bg-[#F6C445] selection:text-black" style={{ background: NIGHT, color: WHITE, ...body }}>
      {/* Concourse sign */}
      <header className="mx-auto flex max-w-[1400px] flex-wrap items-end justify-between gap-x-10 gap-y-6 px-5 pt-8 ipad:px-10">
        <div>
          <h1 className="text-[40px] leading-[1] font-bold tracking-[-0.01em] ipad:text-[56px]">{site.name}</h1>
          <p className="mt-3 max-w-[52ch] text-[17px] leading-relaxed" style={{ color: DIM }}>
            Full-stack and AI developer, CSE student. Every service on this board was planned on paper, then shipped to
            real people. Pick one to see it running.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <a
            href={`mailto:${site.email}`}
            className="inline-flex h-12 items-center rounded-[6px] px-5 text-[16px] font-bold text-black transition-transform active:translate-y-px"
            style={{ background: AMBER }}
          >
            Email me about a project
          </a>
          <a href={site.socials[0].href} target="_blank" rel="noopener noreferrer" className="inline-flex h-12 items-center rounded-[6px] border px-5 text-[16px] font-semibold hover:bg-white/5" style={{ borderColor: "#3A414B" }}>
            GitHub
          </a>
        </div>
      </header>

      <main className="mx-auto mt-8 grid max-w-[1400px] gap-6 px-5 pb-20 ipad:px-10 desktop-sm:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        {/* The board */}
        <section aria-labelledby="board-title" className="rounded-[10px] p-4 ipad:p-6" style={{ background: HOUSING, boxShadow: "inset 0 0 0 1px #262C34" }}>
          <div className="flex items-center justify-between gap-4 border-b pb-4" style={{ borderColor: "#262C34" }}>
            <h2 id="board-title" className="flex items-baseline gap-4">
              <span lang="hi" className="text-[24px] font-bold" style={{ fontFamily: "var(--font-devanagari)", color: AMBER }}>
                प्रस्थान
              </span>
              <span className="text-[24px] font-bold tracking-[0.06em] uppercase" style={flapFont}>
                Departures
              </span>
            </h2>
            <Clock still={still} />
          </div>

          <table className="mt-3 w-full border-separate border-spacing-y-2">
            <caption className="sr-only">Products, as services. Choose one to see it on the platform panel.</caption>
            <thead>
              <tr className="text-left text-[11px] tracking-[0.12em] uppercase" style={{ color: DIM }}>
                <th scope="col" className="hidden pr-3 font-semibold ipad:table-cell">No.</th>
                <th scope="col" className="pr-3 font-semibold">Service</th>
                <th scope="col" className="hidden pr-3 font-semibold wide-lg:table-cell">Runs for</th>
                <th scope="col" className="pr-3 font-semibold">Result</th>
                <th scope="col" className="font-semibold">Status</th>
              </tr>
            </thead>
            <tbody>
              {services.map((p, k) => {
                const on = sel.slug === p.slug;
                return (
                  <tr key={p.slug} className="group">
                    <td className="hidden pr-3 ipad:table-cell">
                      <Flaps text={CODE[p.slug]} width={4} size={22} still={still} delay={k * 90} colour={WHITE} />
                    </td>
                    <td className="pr-3">
                      <button
                        type="button"
                        onClick={() => board(p)}
                        aria-pressed={on}
                        aria-controls="platform"
                        className="relative -m-1 rounded-[4px] p-1 text-left outline-offset-2"
                      >
                        <span className="sr-only">
                          {p.name}, {p.headline.value} {p.headline.label}, live
                        </span>
                        <Flaps text={p.name} width={14} size="clamp(12px, 2.9vw, 22px)" still={still} delay={k * 90 + 60} colour={on ? "#FFFFFF" : AMBER} />
                        {on && <span aria-hidden className="absolute top-1/2 -left-3 size-0 -translate-y-1/2 border-y-[6px] border-l-[8px] border-y-transparent" style={{ borderLeftColor: AMBER }} />}
                      </button>
                    </td>
                    <td className="hidden pr-3 wide-lg:table-cell">
                      <Flaps text={RUNS_FOR[p.slug] ?? ""} width={13} size={22} still={still} delay={k * 90 + 120} />
                    </td>
                    <td className="pr-3">
                      <Flaps text={p.headline.value} width={7} size="clamp(12px, 2.9vw, 22px)" still={still} delay={k * 90 + 180} colour={WHITE} />
                    </td>
                    <td>
                      <span className="flex items-center gap-2">
                        <span aria-hidden className="size-2.5 rounded-full" style={{ background: GREEN, boxShadow: `0 0 10px ${GREEN}` }} />
                        <span className="hidden ipad:inline-flex">
                          <Flaps text="LIVE" width={4} size={22} still={still} delay={k * 90 + 240} colour={GREEN} />
                        </span>
                        <span className="sr-only ipad:hidden">Live</span>
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          <p className="mt-4 border-t pt-4 text-[13px] leading-relaxed" style={{ borderColor: "#262C34", color: DIM }}>
            <span className="font-bold" style={{ color: WHITE }}>
              Announcements:
            </span>{" "}
            {site.recognition.map((r) => `${r.title}, ${r.detail.toLowerCase()}`).join(" · ")}.
          </p>
        </section>

        {/* The platform panel */}
        <section
          ref={panel}
          id="platform"
          aria-live="polite"
          aria-label={`Now boarding: ${sel.name}`}
          className="scroll-mt-4 flex flex-col rounded-[10px] p-4 ipad:p-6"
          style={{ background: HOUSING, boxShadow: "inset 0 0 0 1px #262C34" }}
        >
          <p className="flex items-center justify-between text-[12px] font-semibold tracking-[0.12em] uppercase" style={{ color: DIM }}>
            <span>Now boarding</span>
            <span>Platform {String(services.indexOf(sel) + 1).padStart(2, "0")}</span>
          </p>
          <h2 className="mt-3">
            <Flaps text={sel.name} width={Math.max(10, sel.name.length)} size="clamp(18px, 3.6vw, 34px)" still={still} colour={WHITE} />
          </h2>
          <a href={sel.url} target="_blank" rel="noopener noreferrer" className="group mt-5 block overflow-hidden rounded-[6px]" aria-label={`Open ${sel.name} live`}>
            <div className="relative aspect-[16/10] bg-black">
              <Image key={sel.slug} src={sel.image} alt={`${sel.name}, the live product`} fill priority sizes="(min-width: 1024px) 36vw, 100vw" className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.02]" />
            </div>
          </a>
          <p className="mt-5 flex items-baseline gap-3">
            <span className="text-[44px] leading-none font-bold" style={{ ...flapFont, color: AMBER }}>
              {sel.headline.value}
            </span>
            <span className="text-[15px]" style={{ color: DIM }}>
              {sel.headline.label}
            </span>
          </p>
          <p className="mt-3 text-[15px] leading-relaxed">{sel.summary}</p>
          <p className="mt-3 text-[13px]" style={{ color: DIM }}>
            {sel.stack.slice(0, 6).join(" · ")}
          </p>
          <div className="mt-auto flex flex-wrap gap-3 pt-6">
            <a
              href={sel.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 items-center rounded-[6px] px-4 text-[15px] font-bold text-black active:translate-y-px"
              style={{ background: AMBER }}
            >
              Open it live
            </a>
            <a href={sel.repo} target="_blank" rel="noopener noreferrer" className="inline-flex h-11 items-center rounded-[6px] border px-4 text-[15px] font-semibold hover:bg-white/5" style={{ borderColor: "#3A414B" }}>
              Source
            </a>
            <Link href={`/work/${sel.slug}`} className="inline-flex h-11 items-center rounded-[6px] border px-4 text-[15px] font-semibold hover:bg-white/5" style={{ borderColor: "#3A414B" }}>
              Read the build
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}
