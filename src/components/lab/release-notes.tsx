"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { motion, useInView } from "motion/react";

import { useMotionPaused } from "@/lib/motion-pref";
import { featuredProjects } from "@/lib/projects";
import { site } from "@/lib/site";

/**
 * Direction A: release notes, printed. Anant's work as a changelog run off on
 * continuous greenbar paper: sprocket margins, dot-matrix headings, each
 * product a release with what it added. Cobalt is reserved for things you can
 * press. Keys 1-4 jump to a release; the margin route checks releases off.
 */

const PAPER = "#F6F8F2";
const BAR = "#DCEAD3";
const INK = "#1B211C";
const INK_DIM = "#46524A";
const ACTION = "#2340E8";

/** Greenbar: three printed lines of white, three of green, forever. */
const greenbar = {
  backgroundColor: PAPER,
  backgroundImage: `repeating-linear-gradient(180deg, ${PAPER} 0 72px, ${BAR} 72px 144px)`,
};

/** Tractor-feed margin: punched holes every 24px behind a perforation. */
function Sprockets({ side }: { side: "left" | "right" }) {
  return (
    <div
      aria-hidden
      className={`pointer-events-none absolute inset-y-0 z-10 w-[22px] ipad:w-[40px] ${side === "left" ? "left-0" : "right-0"}`}
      style={{
        backgroundColor: PAPER,
        backgroundImage: `radial-gradient(circle at 50% 12px, #C9CFC4 0 4.5px, #AEB6A9 5px, transparent 5.5px)`,
        backgroundSize: "100% 24px",
        [side === "left" ? "borderRight" : "borderLeft"]: `1.5px dashed #B9C2B3`,
      }}
    />
  );
}

/** Prints its children in: the printhead sweeps down in line-height steps. */
function Printed({
  children,
  className = "",
  lines = 3,
  delay = 0,
  eager = false,
}: {
  children: React.ReactNode;
  className?: string;
  lines?: number;
  delay?: number;
  eager?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { once: true, margin: "0px 0px -15% 0px" });
  const still = useMotionPaused();
  const on = still || seen || eager;
  return (
    <motion.div
      ref={ref}
      className={className}
      initial={false}
      animate={{ clipPath: on ? "inset(0 0 0% 0)" : "inset(0 0 100% 0)" }}
      // A printhead advances a line at a time: stepped easing, one step per printed line.
      transition={
        still
          ? { duration: 0 }
          : { duration: Math.min(0.9, 0.12 * lines), delay, ease: (t: number) => Math.min(1, Math.ceil(t * lines) / lines) }
      }
    >
      {children}
    </motion.div>
  );
}

export function ReleaseNotes() {
  const releases = featuredProjects;
  const refs = useRef<(HTMLElement | null)[]>([]);
  const [passed, setPassed] = useState(-1);

  // Keys 1-4 jump to a release (the way a teletext page is keyed).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target as HTMLElement;
      if (t.closest("input, textarea, [contenteditable]")) return;
      const n = Number(e.key);
      if (n >= 1 && n <= releases.length) refs.current[n - 1]?.scrollIntoView({ block: "start" });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [releases.length]);

  // The margin route: a checkpoint fills once its release has reached the top third.
  useEffect(() => {
    const onScroll = () => {
      let p = -1;
      refs.current.forEach((el, i) => {
        if (el && el.getBoundingClientRect().top < window.innerHeight * 0.35) p = i;
      });
      setPassed(p);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div
      className="relative min-h-dvh overflow-x-clip px-[22px] text-[var(--ink)] selection:bg-[#2340E8] selection:text-white ipad:px-[40px]"
      style={{ ...greenbar, ["--ink" as string]: INK, fontFamily: "var(--font-schibsted)" }}
    >
      <Sprockets side="left" />
      <Sprockets side="right" />

      {/* The route through the releases, in the left margin of the printout */}
      <nav
        aria-label="Releases"
        className="fixed top-1/2 left-[56px] z-20 hidden -translate-y-1/2 flex-col items-center gap-0 desktop-sm:flex"
      >
        {releases.map((r, i) => (
          <div key={r.slug} className="flex flex-col items-center">
            {i > 0 && (
              <span
                aria-hidden
                className="h-10 w-px"
                style={{ backgroundImage: `linear-gradient(${passed >= i ? INK : "#9AA597"} 50%, transparent 50%)`, backgroundSize: "1px 6px" }}
              />
            )}
            <a
              href={`#release-${r.slug}`}
              aria-label={`Release ${i + 1}: ${r.name}`}
              className="relative grid size-7 place-items-center rounded-full border-[1.5px] text-[11px] transition-colors duration-300 before:absolute before:-inset-2 before:content-['']"
              style={{
                fontFamily: "var(--font-doto)",
                fontWeight: 900,
                borderColor: INK,
                background: passed >= i ? INK : PAPER,
                color: passed >= i ? PAPER : INK,
              }}
            >
              {i + 1}
            </a>
          </div>
        ))}
      </nav>

      <main className="relative mx-auto max-w-[1180px] px-4 ipad:px-10 desktop-sm:px-24">
        {/* Print job header */}
        <header className="pt-[54px] ipad:pt-[72px]">
          <Printed eager lines={1} className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 text-[11px] tracking-[0.08em] uppercase">
            <span style={{ fontFamily: "var(--font-martian)", color: INK_DIM }}>
              Release notes · Job 0001 · {releases.length} releases · all live
            </span>
            <span style={{ fontFamily: "var(--font-martian)", color: INK_DIM }} className="hidden ipad:inline">
              Key 1–{releases.length} to jump
            </span>
          </Printed>

          <Printed eager lines={4} delay={0.15}>
            <h1
              className="mt-[18px] text-[15.5vw] leading-[0.86] tracking-[-0.01em] uppercase desktop-sm:text-[min(10.6vw,152px)]"
              style={{ fontFamily: "var(--font-doto)", fontWeight: 900 }}
            >
              Anant
              <br />
              Tirupati
            </h1>
          </Printed>

          <Printed eager lines={3} delay={0.6} className="mt-8 grid gap-8 desktop-sm:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] desktop-sm:items-end">
            <p className="max-w-[30ch] text-[21px] leading-[1.35] ipad:text-[26px]">
              Full-stack and AI developer, CSE student. Every release below was planned first, then shipped to real
              people.
            </p>
            <div className="flex flex-wrap gap-x-7 gap-y-3 text-[15px] desktop-sm:justify-end">
              <a
                href="#releases"
                className="font-semibold underline decoration-2 underline-offset-[6px] hover:decoration-[3px]"
                style={{ color: ACTION }}
              >
                Read the releases ↓
              </a>
              <a
                href={`mailto:${site.email}`}
                className="font-semibold underline decoration-2 underline-offset-[6px] hover:decoration-[3px]"
                style={{ color: ACTION }}
              >
                {site.email}
              </a>
            </div>
          </Printed>
        </header>

        {/* Release index: the whole changelog, on screen one */}
        <Printed eager lines={6} delay={0.85} className="mt-12 ipad:mt-16">
          <table id="releases" className="w-full border-collapse text-left text-[14px] ipad:text-[15px]">
            <caption className="sr-only">All releases</caption>
            <thead>
              <tr
                className="border-y-[1.5px] text-[10px] tracking-[0.12em] uppercase"
                style={{ borderColor: INK, fontFamily: "var(--font-martian)" }}
              >
                <th scope="col" className="py-2 pr-4 font-normal">#</th>
                <th scope="col" className="py-2 pr-4 font-normal">Release</th>
                <th scope="col" className="hidden py-2 pr-4 font-normal ipad:table-cell">What shipped</th>
                <th scope="col" className="py-2 text-right font-normal">Result</th>
              </tr>
            </thead>
            <tbody>
              {releases.map((r, i) => (
                <tr key={r.slug} className="group border-b border-dashed" style={{ borderColor: "#9AA597" }}>
                  <td className="py-3 pr-4 align-top" style={{ fontFamily: "var(--font-doto)", fontWeight: 900, fontSize: 20 }}>
                    {i + 1}
                  </td>
                  <td className="py-3 pr-4 align-top">
                    <a
                      href={`#release-${r.slug}`}
                      className="text-[17px] font-semibold underline decoration-transparent decoration-2 underline-offset-4 transition-colors group-hover:decoration-current"
                      style={{ color: ACTION }}
                    >
                      {r.name}
                    </a>
                  </td>
                  <td className="hidden py-3 pr-4 align-top ipad:table-cell" style={{ color: INK_DIM }}>
                    {r.tagline}
                  </td>
                  <td className="py-3 text-right align-top whitespace-nowrap">
                    <span style={{ fontFamily: "var(--font-doto)", fontWeight: 900, fontSize: 20 }}>{r.headline.value}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Printed>

        {/* The releases */}
        <div className="mt-24 flex flex-col gap-28 pb-32 ipad:mt-32 ipad:gap-36">
          {releases.map((r, i) => (
            <article
              key={r.slug}
              id={`release-${r.slug}`}
              ref={(el) => {
                refs.current[i] = el;
              }}
              aria-labelledby={`rn-${r.slug}`}
              className="scroll-mt-10"
            >
              <Printed lines={2}>
                <div className="flex items-center gap-4 text-[13px] tracking-[0.1em] uppercase" style={{ fontFamily: "var(--font-doto)", fontWeight: 900 }}>
                  <span>Release {String(i + 1).padStart(2, "0")}</span>
                  <span aria-hidden className="h-[3px] flex-1" style={{ backgroundImage: `radial-gradient(circle, ${INK} 1.2px, transparent 1.5px)`, backgroundSize: "6px 3px" }} />
                  <span>Shipped</span>
                </div>
                <h2
                  id={`rn-${r.slug}`}
                  className="mt-4 text-[13vw] leading-[0.9] uppercase ipad:text-[84px]"
                  style={{ fontFamily: "var(--font-doto)", fontWeight: 900 }}
                >
                  {r.name}
                </h2>
                <p className="mt-3 text-[19px]" style={{ color: INK_DIM }}>
                  {r.tagline}. {r.role}
                </p>
              </Printed>

              <div className="mt-10 grid gap-10 desktop-sm:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] desktop-sm:gap-14">
                <Printed lines={r.highlights.length + 4}>
                  {/* The figure, annotated on a leader line */}
                  <div className="relative flex flex-wrap items-end gap-x-4 gap-y-3">
                    <span className="text-[72px] leading-[0.85] ipad:text-[96px]" style={{ fontFamily: "var(--font-doto)", fontWeight: 900 }}>
                      {r.headline.value}
                    </span>
                    <span className="mb-3 flex min-w-[17ch] flex-1 items-center gap-2 text-[14px]" style={{ color: INK_DIM }}>
                      <span aria-hidden className="h-px w-8 shrink-0" style={{ background: INK }} />
                      {r.headline.label}
                    </span>
                  </div>

                  <h3 className="mt-8 text-[11px] tracking-[0.14em] uppercase" style={{ fontFamily: "var(--font-martian)" }}>
                    Added
                  </h3>
                  <ul className="mt-2 flex flex-col">
                    {r.highlights.map((h) => (
                      <li key={h} className="flex gap-3 border-b border-dashed py-2 text-[15px] leading-snug" style={{ borderColor: "#9AA597" }}>
                        <span aria-hidden style={{ fontFamily: "var(--font-martian)" }}>+</span>
                        {h}
                      </li>
                    ))}
                  </ul>
                  <p className="mt-4 text-[13px]" style={{ fontFamily: "var(--font-martian)", color: INK_DIM }}>
                    {r.stack.slice(0, 6).join(" · ")}
                  </p>

                  <div className="mt-8 flex flex-wrap gap-x-7 gap-y-3 text-[15px] font-semibold">
                    <a href={r.url} target="_blank" rel="noopener noreferrer" className="underline decoration-2 underline-offset-[6px]" style={{ color: ACTION }}>
                      Open it live ↗
                    </a>
                    <a href={r.repo} target="_blank" rel="noopener noreferrer" className="underline decoration-2 underline-offset-[6px]" style={{ color: ACTION }}>
                      Source ↗
                    </a>
                    <Link href={`/work/${r.slug}`} className="underline decoration-2 underline-offset-[6px]" style={{ color: ACTION }}>
                      Read the build →
                    </Link>
                  </div>
                </Printed>

                {/* The product, printed: grey ink on the page, full colour when you point at it */}
                <Printed lines={8} delay={0.1}>
                  <figure className="group relative">
                    <div className="relative aspect-[16/10] overflow-hidden border-[1.5px]" style={{ borderColor: INK }}>
                      <Image
                        src={r.image}
                        alt={`${r.name}, the live product`}
                        fill
                        sizes="(min-width: 1024px) 600px, 100vw"
                        className="object-cover object-top mix-blend-multiply grayscale-[0.92] contrast-[1.08] transition-[filter] duration-500 group-hover:grayscale-0"
                      />
                    </div>
                    <figcaption className="mt-2 flex justify-between text-[11px] tracking-[0.08em] uppercase" style={{ fontFamily: "var(--font-martian)", color: INK_DIM }}>
                      <span>{r.domain}</span>
                      <span>Fig. {i + 1}</span>
                    </figcaption>
                  </figure>
                </Printed>
              </div>
            </article>
          ))}
        </div>

        <footer className="border-t-[1.5px] py-10 text-[11px] tracking-[0.1em] uppercase" style={{ borderColor: INK, fontFamily: "var(--font-martian)", color: INK_DIM }}>
          End of job 0001 · {site.name} · tear here
        </footer>
      </main>
    </div>
  );
}
