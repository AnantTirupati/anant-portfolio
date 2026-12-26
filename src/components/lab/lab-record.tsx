"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";

import { useMotionPaused } from "@/lib/motion-pref";
import { projects, type Project } from "@/lib/projects";
import { site } from "@/lib/site";

/**
 * Direction B: the practical record. Every CSE student in India keeps one:
 * a ruled record book, a red margin, printed fields filled in blue ballpoint,
 * an index of experiments. Here the experiments are his products. The book
 * lies open on its rexine cover: the index on the left, the chosen experiment
 * on the right. Picking a row turns the right-hand page.
 */

const REXINE = "#4A1820";
const PAGE = "#FBFCFE";
const RULE = "#BFD0EE";
const MARGIN = "#E0646A";
const PRINT = "#2B3245";
const PEN = "#1A3BA8";
const STAMP = "#1E8A55";
const LINE = 32;

const ruled = {
  backgroundColor: PAGE,
  backgroundImage: `linear-gradient(transparent ${LINE - 1}px, ${RULE} ${LINE - 1}px)`,
  backgroundSize: `100% ${LINE}px`,
  backgroundPosition: "0 8px",
};

const hand = { fontFamily: "var(--font-kalam)", color: PEN } as const;
const printed = { fontFamily: "var(--font-anek)", color: PRINT, fontStretch: "87.5%" } as const;

/** A rubber stamp, struck slightly crooked, ink not quite even. */
function Stamp({ children, rotate = -8 }: { children: React.ReactNode; rotate?: number }) {
  return (
    <span
      className="inline-block rounded-[3px] border-2 px-1.5 py-px text-[11px] font-bold tracking-[0.14em] uppercase"
      style={{
        ...printed,
        color: STAMP,
        borderColor: STAMP,
        transform: `rotate(${rotate}deg)`,
        opacity: 0.86,
        maskImage: "radial-gradient(circle at 30% 40%, #000 55%, rgb(0 0 0 / 0.7) 80%)",
      }}
    >
      {children}
    </span>
  );
}

/** A printed field with a handwritten entry on the dotted line. */
function Field({ label, children, className = "" }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={`flex items-baseline gap-2 ${className}`}>
      <span className="shrink-0 text-[12px] tracking-[0.06em] uppercase" style={printed}>
        {label}
      </span>
      <span className="min-w-0 flex-1 border-b border-dotted text-[20px] leading-none" style={{ ...hand, borderColor: PRINT }}>
        {children}
      </span>
    </div>
  );
}

/** Ballpoint: lines are written left to right, one after another. */
function Written({ children, delay = 0, still }: { children: React.ReactNode; delay?: number; still: boolean }) {
  return (
    <motion.div
      initial={still ? false : { clipPath: "inset(0 100% 0 0)" }}
      animate={{ clipPath: "inset(0 0% 0 0)" }}
      transition={still ? { duration: 0 } : { duration: 0.55, delay, ease: [0.3, 0, 0.2, 1] }}
    >
      {children}
    </motion.div>
  );
}

function Experiment({ p, n, still }: { p: Project; n: number; still: boolean }) {
  let d = 0.15;
  const next = (step = 0.12) => (d += step);
  return (
    <div className="flex h-full flex-col" style={{ lineHeight: `${LINE}px` }}>
      <div className="flex items-baseline justify-between gap-4 pt-[7px]">
        <Field label="Expt. No.">
          <span className="text-[24px]">{n}</span>
        </Field>
        <Field label="Date" className="w-[34%]">
          {""}
        </Field>
      </div>

      <Written still={still} delay={next(0.05)}>
        <h2 className="mt-[6px] text-center text-[30px] font-bold underline decoration-[1.5px] underline-offset-[6px]" style={hand}>
          {p.name}
        </h2>
      </Written>

      <Written still={still} delay={next()}>
        <p className="mt-[2px] text-[19px]" style={hand}>
          <span className="mr-2 font-bold underline underline-offset-4">Aim:</span>
          {p.tagline}, built for real users.
        </p>
      </Written>
      <Written still={still} delay={next()}>
        <p className="text-[19px]" style={hand}>
          <span className="mr-2 font-bold underline underline-offset-4">Tools:</span>
          {p.stack.slice(0, 5).join(", ")}.
        </p>
      </Written>
      <Written still={still} delay={next()}>
        <p className="text-[19px] font-bold underline underline-offset-4" style={hand}>
          Procedure:
        </p>
      </Written>
      <ol className="text-[18px]" style={hand}>
        {p.build.slice(0, 3).map((b, i) => (
          <Written key={b.title} still={still} delay={next(0.1)}>
            <li className="truncate pl-4">
              {i + 1}. {b.title}.
            </li>
          </Written>
        ))}
      </ol>

      {/* Observation: the live product, printed out and taped in */}
      <div className="mt-[10px] flex items-start gap-5">
        <figure className="relative w-[56%] shrink-0 rotate-[-1.6deg] bg-white p-[6px] shadow-[0_6px_14px_-6px_rgb(20_20_40/0.45)]">
          <div className="relative aspect-[16/10] overflow-hidden">
            <Image src={p.image} alt={`${p.name}, the live product`} fill sizes="380px" className="object-cover object-top" />
          </div>
          <span aria-hidden className="absolute -top-2 left-4 h-4 w-14 rotate-[-6deg] bg-[rgb(255_250_220/0.75)] shadow-sm" />
          <span aria-hidden className="absolute -right-3 -bottom-1 h-4 w-14 rotate-[-38deg] bg-[rgb(255_250_220/0.75)] shadow-sm" />
          <figcaption className="sr-only">Observation: {p.domain}</figcaption>
        </figure>
        <div className="min-w-0 flex-1 pt-1">
          <p className="text-[19px] font-bold underline underline-offset-4" style={hand}>
            Result:
          </p>
          <p className="text-[38px] leading-[1.1] font-bold" style={hand}>
            <span className="relative inline-block">
              {p.headline.value}
              <span aria-hidden className="absolute inset-x-0 -bottom-1 h-[2px] rotate-[-1.5deg]" style={{ background: PEN }} />
              <span aria-hidden className="absolute inset-x-1 -bottom-[7px] h-[2px] rotate-[-0.8deg]" style={{ background: PEN }} />
            </span>
          </p>
          <p className="mt-1 text-[17px] leading-[24px]" style={hand}>
            {p.headline.label}
          </p>
          <div className="mt-3">
            <Stamp rotate={-6}>Shipped · live</Stamp>
          </div>
        </div>
      </div>

      <nav aria-label={`${p.name} links`} className="mt-auto flex flex-wrap gap-x-6 gap-y-1 pb-3 text-[14px] font-semibold tracking-[0.04em] uppercase" style={printed}>
        <a href={p.url} target="_blank" rel="noopener noreferrer" className="underline decoration-2 underline-offset-4" style={{ color: PEN }}>
          Open it live
        </a>
        <a href={p.repo} target="_blank" rel="noopener noreferrer" className="underline decoration-2 underline-offset-4" style={{ color: PEN }}>
          Source code
        </a>
        <Link href={`/work/${p.slug}`} className="underline decoration-2 underline-offset-4" style={{ color: PEN }}>
          Read the build
        </Link>
      </nav>
    </div>
  );
}

export function LabRecord() {
  const still = useMotionPaused();
  const list = [...projects].sort((a, b) => Number(b.featured) - Number(a.featured));
  const [open, setOpen] = useState(0);
  const pageRef = useRef<HTMLDivElement>(null);

  const turnTo = (i: number) => {
    setOpen(i);
    // On a phone the right-hand page sits below the index: bring it up.
    if (window.matchMedia("(max-width: 1023px)").matches) pageRef.current?.scrollIntoView({ block: "start" });
  };

  return (
    <div
      className="min-h-dvh p-3 selection:bg-[#1A3BA8] selection:text-white ipad:p-6 desktop-sm:p-8"
      style={{
        backgroundColor: REXINE,
        backgroundImage:
          "radial-gradient(rgb(255 255 255 / 0.05) 1px, transparent 1.4px), radial-gradient(rgb(0 0 0 / 0.18) 1px, transparent 1.4px)",
        backgroundSize: "5px 5px, 7px 7px",
        backgroundPosition: "0 0, 2px 3px",
      }}
    >
      {/* The open book: two pages on one gutter */}
      <div className="relative mx-auto grid max-w-[1440px] overflow-hidden rounded-[4px] shadow-[0_30px_60px_-20px_rgb(0_0_0/0.6)] desktop-sm:h-[calc(100dvh-64px)] desktop-sm:min-h-[760px] desktop-sm:grid-cols-2">
        {/* LEFT: index */}
        <section aria-labelledby="index-title" className="relative pr-5 pb-10 pl-11 ipad:px-12 ipad:pl-16 desktop-sm:pr-14 desktop-sm:pl-[92px]" style={ruled}>
          <span aria-hidden className="absolute inset-y-0 left-[18px] w-[1.5px] ipad:left-[40px] desktop-sm:left-[72px]" style={{ background: MARGIN }} />
          <div style={{ lineHeight: `${LINE}px` }}>
            <p className="pt-[7px] text-center text-[12px] tracking-[0.3em] uppercase" style={printed}>
              Practical record
            </p>
            <div className="mt-[4px] grid gap-y-[2px]">
              <Field label="Name">
                <h1 className="text-[30px]" style={hand}>
                  {site.name}
                </h1>
              </Field>
              <Field label="Branch">CSE · full-stack and AI</Field>
              <Field label="Subject">Planning products, then shipping them</Field>
            </div>

            <h2 id="index-title" className="mt-[32px] text-center text-[22px] font-semibold tracking-[0.42em] uppercase" style={printed}>
              Index
            </h2>

            <table className="mt-[6px] w-full border-collapse text-left">
              <caption className="sr-only">Experiments: pick one to turn to its page</caption>
              <thead>
                <tr className="text-[11px] tracking-[0.08em] uppercase" style={printed}>
                  <th scope="col" className="w-[3.2rem] border-y-[1.5px] border-r py-0 font-semibold" style={{ borderColor: PRINT }}>S. No.</th>
                  <th scope="col" className="border-y-[1.5px] border-r px-3 py-0 font-semibold" style={{ borderColor: PRINT }}>Name of the experiment</th>
                  <th scope="col" className="hidden w-[5rem] border-y-[1.5px] border-r px-2 py-0 font-semibold ipad:table-cell" style={{ borderColor: PRINT }}>Result</th>
                  <th scope="col" className="w-[6.5rem] border-y-[1.5px] px-2 py-0 font-semibold" style={{ borderColor: PRINT }}>Remarks</th>
                </tr>
              </thead>
              <tbody>
                {list.map((p, i) => (
                  <tr key={p.slug} className="align-top" style={{ background: open === i ? "rgb(26 59 168 / 0.07)" : undefined }}>
                    <td className="border-r border-b text-center text-[20px]" style={{ ...hand, borderColor: RULE }}>
                      {i + 1}
                    </td>
                    <td className="border-r border-b px-3" style={{ borderColor: RULE }}>
                      <button
                        type="button"
                        onClick={() => turnTo(i)}
                        aria-pressed={open === i}
                        aria-controls="experiment-page"
                        className="group w-full cursor-pointer text-left text-[20px] leading-[31px]"
                        style={hand}
                      >
                        <span className="underline decoration-transparent decoration-[1.5px] underline-offset-4 transition-colors group-hover:decoration-current">
                          {p.name}
                        </span>
                        <span className="hidden text-[16px] opacity-75 wide-lg:inline"> — {p.tagline}</span>
                      </button>
                    </td>
                    <td className="hidden border-r border-b px-2 text-[19px] whitespace-nowrap ipad:table-cell" style={{ ...hand, borderColor: RULE }}>
                      {p.headline.value}
                    </td>
                    <td className="border-b px-2" style={{ borderColor: RULE }}>
                      <Stamp rotate={i % 2 ? 5 : -7}>Shipped</Stamp>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <p className="mt-[32px] max-w-[46ch] text-[19px]" style={hand}>
              Every product here was planned on paper first, then shipped to real people. Pick an experiment to turn to
              its page.
            </p>
            <p className="mt-[0px] text-[14px] font-semibold tracking-[0.04em] uppercase" style={printed}>
              <a href={`mailto:${site.email}`} className="underline decoration-2 underline-offset-4" style={{ color: PEN }}>
                Write to {site.email}
              </a>
            </p>
          </div>
        </section>

        {/* The gutter */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-y-0 left-1/2 hidden w-16 -translate-x-1/2 desktop-sm:block"
          style={{ background: "linear-gradient(90deg, transparent, rgb(30 35 60 / 0.16) 45%, rgb(30 35 60 / 0.28) 50%, rgb(30 35 60 / 0.16) 55%, transparent)" }}
        />

        {/* RIGHT: the experiment, turned to */}
        <section
          id="experiment-page"
          ref={pageRef}
          aria-live="polite"
          aria-label="Experiment"
          className="relative overflow-hidden pr-5 pl-11 ipad:px-12 ipad:pl-16 desktop-sm:pr-14 desktop-sm:pl-[92px]"
          style={{ ...ruled, perspective: 1600 }}
        >
          <span aria-hidden className="absolute inset-y-0 left-[18px] w-[1.5px] ipad:left-[40px] desktop-sm:left-[72px]" style={{ background: MARGIN }} />
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={list[open].slug}
              className="h-full"
              style={{ transformOrigin: "0% 50%" }}
              initial={still ? false : { rotateY: -70, opacity: 0 }}
              animate={{ rotateY: 0, opacity: 1 }}
              exit={still ? undefined : { rotateY: 14, opacity: 0 }}
              transition={still ? { duration: 0 } : { duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
            >
              <Experiment p={list[open]} n={open + 1} still={still} />
            </motion.div>
          </AnimatePresence>
          <p aria-hidden className="absolute right-6 bottom-2 text-[12px]" style={printed}>
            Page {open * 4 + 2}
          </p>
        </section>
      </div>
    </div>
  );
}
