"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";

import { useMotionPaused } from "@/lib/motion-pref";
import { featuredProjects } from "@/lib/projects";
import { site } from "@/lib/site";

/**
 * Direction F: a Swiss launch poster. One sheet on a strict twelve-column
 * grid: flush-left type at poster scale, a single red reserved for the live
 * mark and the actions, the work set in as photography. The numbered index
 * along the foot is the contents map and the navigation (keys 1–4 too), and
 * every product has its own address. Depth comes from overlap alone: no
 * shadows anywhere.
 */

const PAPER = "#F2F0EA";
const INK = "#111111";
const GREY = "#5B5A55";
const RED = "#E2231A";

const sans = { fontFamily: "var(--font-archivo)" } as const;
const condensed = { fontFamily: "var(--font-archivo)", fontStretch: "62%" } as const;

export function SwissPoster() {
  const still = useMotionPaused();
  const items = featuredProjects;
  const [i, setI] = useState(0);
  const p = items[i];

  // Keys 1–4 pick a product; its address lands in the URL so it can be shared.
  useEffect(() => {
    const fromHash = items.findIndex((it) => `#${it.slug}` === window.location.hash);
    if (fromHash >= 0) setI(fromHash);
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target as HTMLElement;
      if (t.closest("input, textarea, [contenteditable]")) return;
      const n = Number(e.key);
      if (n >= 1 && n <= items.length) {
        setI(n - 1);
        history.replaceState(null, "", `#${items[n - 1].slug}`);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [items]);

  const pick = (k: number) => {
    setI(k);
    history.replaceState(null, "", `#${items[k].slug}`);
  };

  return (
    <div className="min-h-dvh overflow-x-clip selection:bg-[#E2231A] selection:text-white" style={{ background: PAPER, color: INK, ...sans }}>
      {/* ---------------------------------------------------------- the sheet */}
      <section className="relative flex min-h-dvh flex-col px-5 pt-5 pb-0 ipad:px-10 ipad:pt-8">
        {/* Head row: four grid columns of plain facts */}
        <header className="grid grid-cols-2 gap-x-6 gap-y-4 text-[14px] leading-[1.35] ipad:grid-cols-4 desktop-sm:grid-cols-12">
          <p className="font-bold desktop-sm:col-span-3">
            {site.name}
            <br />
            <span className="font-normal" style={{ color: GREY }}>
              Portfolio 2026
            </span>
          </p>
          <p className="desktop-sm:col-span-3">
            Full-stack and AI developer.
            <br />
            CSE student.
          </p>
          <p className="desktop-sm:col-span-3">
            Four products, all live.
            <br />
            Each one planned on paper first.
          </p>
          <nav aria-label="Primary" className="flex flex-col items-start gap-1 desktop-sm:col-span-3 desktop-sm:items-end">
            <a href="#work" className="font-bold underline decoration-2 underline-offset-4 hover:no-underline" style={{ color: RED }}>
              See the work
            </a>
            <a href={`mailto:${site.email}`} className="underline decoration-1 underline-offset-4 hover:no-underline">
              {site.email}
            </a>
          </nav>
        </header>

        {/* The poster field */}
        <div className="relative mt-6 grid flex-1 grid-cols-1 gap-x-6 desktop-sm:mt-2 desktop-sm:grid-cols-12">
          <h1
            className="relative z-0 text-[26vw] leading-[0.8] font-extrabold tracking-[-0.02em] uppercase desktop-sm:col-span-8 desktop-sm:col-start-1 desktop-sm:row-start-1 desktop-sm:pt-4 desktop-sm:text-[min(15.5vw,236px)]"
            style={condensed}
          >
            <span className="block">Planned</span>
            <span className="block">then</span>
            <span className="block">
              shipped<span style={{ color: RED }}>.</span>
            </span>
          </h1>

          {/* The work, set in as photography; it overlaps the tail of the type */}
          <figure className="relative z-10 mt-8 desktop-sm:col-span-5 desktop-sm:col-start-8 desktop-sm:row-start-1 desktop-sm:mt-10 desktop-sm:self-start">
            <a href={p.url} target="_blank" rel="noopener noreferrer" className="group block" aria-label={`Open ${p.name} live`}>
              <div className="relative aspect-[16/10] overflow-hidden bg-black">
                <AnimatePresence initial={false} mode="popLayout">
                  <motion.div
                    key={p.slug}
                    className="absolute inset-0"
                    initial={still ? false : { clipPath: "inset(0 0 100% 0)" }}
                    animate={{ clipPath: "inset(0 0 0% 0)" }}
                    exit={{ opacity: 1 }}
                    transition={{ duration: still ? 0 : 0.55, ease: [0.7, 0, 0.2, 1] }}
                  >
                    <Image src={p.image} alt={`${p.name}, the live product`} fill priority sizes="(min-width: 1024px) 40vw, 100vw" className="object-cover object-top" />
                  </motion.div>
                </AnimatePresence>
              </div>
            </a>
            <figcaption className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 text-[14px] leading-snug">
              <span className="font-bold tabular-nums">{String(i + 1).padStart(2, "0")}</span>
              <span>
                <span className="font-bold">{p.name}.</span> {p.tagline}.{" "}
                <a href={p.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:no-underline">
                  {p.domain}
                </a>
              </span>
            </figcaption>
            {/* The live mark: the poster's one disc */}
            <span
              aria-hidden
              className="absolute -right-2 -bottom-16 grid size-[112px] place-items-center rounded-full text-center text-[15px] leading-tight font-bold text-white desktop-sm:-bottom-52 desktop-sm:left-[46%] desktop-sm:right-auto desktop-sm:size-[176px] desktop-sm:text-[21px]"
              style={{ background: RED }}
            >
              4 live
              <br />
              products
            </span>
          </figure>
        </div>

        {/* The index: contents map and navigation */}
        <nav aria-label="Products" className="mt-10 border-t-[3px] desktop-sm:mt-6" style={{ borderColor: INK }}>
          <ol className="grid grid-cols-2 gap-x-6 desktop-sm:grid-cols-4">
            {items.map((it, k) => {
              const on = k === i;
              return (
                <li key={it.slug}>
                  <button
                    type="button"
                    onClick={() => pick(k)}
                    onMouseEnter={() => pick(k)}
                    aria-current={on ? "true" : undefined}
                    aria-keyshortcuts={String(k + 1)}
                    className="group grid w-full grid-cols-[auto_1fr] items-baseline gap-x-3 py-4 text-left"
                  >
                    <span className="text-[15px] font-bold tabular-nums" style={{ color: on ? RED : INK }}>
                      {String(k + 1).padStart(2, "0")}
                    </span>
                    <span className="text-[17px] leading-tight font-bold group-hover:underline group-hover:underline-offset-4">{it.name}</span>
                    <span />
                    <span className="mt-1 text-[clamp(34px,4.4vw,64px)] leading-[0.9] font-extrabold tracking-[-0.01em]" style={{ ...condensed, color: on ? RED : INK }}>
                      {it.headline.value}
                    </span>
                    <span />
                    <span className="mt-1 text-[13px] leading-snug" style={{ color: GREY }}>
                      {it.headline.label}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>
      </section>

      {/* ---------------------------------------------------- the work, plated */}
      <section id="work" aria-labelledby="work-title" className="scroll-mt-0 px-5 pb-24 ipad:px-10">
        <h2 id="work-title" className="border-t-[3px] pt-5 text-[14px] font-bold" style={{ borderColor: INK }}>
          The work, one sheet each
        </h2>
        <div className="mt-2">
          {items.map((it, k) => (
            <article
              key={it.slug}
              id={`sheet-${it.slug}`}
              className="grid grid-cols-1 gap-x-6 gap-y-6 border-b-[1.5px] py-10 desktop-sm:grid-cols-12"
              style={{ borderColor: INK }}
            >
              <p className="text-[96px] leading-[0.8] font-extrabold tabular-nums desktop-sm:col-span-2 desktop-sm:text-[132px]" style={condensed}>
                {String(k + 1).padStart(2, "0")}
              </p>
              <div className="flex flex-col desktop-sm:col-span-4">
                <h3 className="text-[40px] leading-[0.95] font-extrabold uppercase" style={condensed}>
                  {it.name}
                </h3>
                <p className="mt-1 text-[15px] font-bold">{it.tagline}</p>
                <p className="mt-4 max-w-[46ch] text-[15px] leading-relaxed" style={{ color: GREY }}>
                  {it.summary}
                </p>
                <p className="mt-6 text-[72px] leading-[0.85] font-extrabold" style={{ ...condensed, color: RED }}>
                  {it.headline.value}
                </p>
                <p className="mt-1 text-[14px]">{it.headline.label}</p>
                <p className="mt-auto flex flex-wrap gap-x-5 gap-y-2 pt-6 text-[14px] font-bold">
                  <a href={it.url} target="_blank" rel="noopener noreferrer" className="underline decoration-2 underline-offset-4 hover:no-underline" style={{ color: RED }}>
                    Open it live
                  </a>
                  <a href={it.repo} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:no-underline">
                    Source
                  </a>
                  <Link href={`/work/${it.slug}`} className="underline underline-offset-4 hover:no-underline">
                    Read the build
                  </Link>
                </p>
              </div>
              <div className="desktop-sm:col-span-6">
                <div className="relative aspect-[16/10] overflow-hidden bg-black">
                  <Image src={it.image} alt={`${it.name}, the live product`} fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover object-top" />
                </div>
                <p className="mt-3 text-[13px]" style={{ color: GREY }}>
                  {it.stack.slice(0, 5).join(" · ")}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
