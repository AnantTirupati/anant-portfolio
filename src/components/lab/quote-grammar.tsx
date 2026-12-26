"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { motion } from "motion/react";
import { ArrowRight, ArrowUpRight, CaretLeft, CaretRight, Cube, EnvelopeSimple, GithubLogo, IdentificationBadge, Medal } from "@phosphor-icons/react";

import { useMotionPaused } from "@/lib/motion-pref";
import { featuredProjects } from "@/lib/projects";
import { site } from "@/lib/site";

/**
 * Direction C: industrial quote grammar. A stockroom, not a gallery: every
 * zone wears its literal name in straight quotes, every product is a tagged
 * item with an ID, hazard stripes run under whatever matters, and the safety
 * orange zip tie marks the one item you are holding.
 */

const WHITE = "#F1F1EC";
const BLACK = "#101010";
const ORANGE = "#FF5B14";
const GREY = "#55554F";

const CODES = ["NS-01", "RR-02", "PPT-03", "LG-04"];

const hazard = (a = BLACK, b = WHITE, w = 9) => ({
  backgroundImage: `repeating-linear-gradient(45deg, ${a} 0 ${w}px, ${b} ${w}px ${w * 2}px)`,
});

const display = { fontFamily: "var(--font-shoulders)", fontVariationSettings: '"opsz" 72' } as const;
const mono = { fontFamily: "var(--font-martian)", fontStretch: "87.5%" } as const;

/** Straight quotes around the obvious. */
function Q({ children }: { children: React.ReactNode }) {
  // One inline unit, so a parent's flex gap never separates the quotes from the words.
  return (
    <span>
      <span aria-hidden>&quot;</span>
      {children}
      <span aria-hidden>&quot;</span>
    </span>
  );
}

/** A barcode drawn from the characters of its code: same code, same bars. */
function Barcode({ code, className = "" }: { code: string; className?: string }) {
  const bars = code
    .split("")
    .flatMap((c) => {
      const n = c.charCodeAt(0);
      return [1 + (n % 3), 1 + ((n >> 2) % 2), 1 + ((n >> 1) % 3), 1];
    });
  let x = 0;
  return (
    <svg aria-hidden viewBox={`0 0 ${bars.reduce((a, b) => a + b, 0) + bars.length} 20`} preserveAspectRatio="none" className={className}>
      {bars.map((w, i) => {
        const r = i % 2 === 0 ? <rect key={i} x={x} y={0} width={w} height={20} fill="currentColor" /> : null;
        x += w + 1;
        return r;
      })}
    </svg>
  );
}

/** The safety-orange zip-tie tag: swings once when its item is picked up. */
function Tag({ code, label, swingKey, still }: { code: string; label: string; swingKey: string; still: boolean }) {
  return (
    <div className="pointer-events-none absolute -top-[18px] right-[22px] z-20 flex flex-col items-center" aria-hidden>
      <span className="h-[34px] w-[2px]" style={{ background: BLACK }} />
      <motion.div
        key={swingKey}
        className="relative -mt-1 w-[96px] origin-top rounded-[6px] px-2 pt-4 pb-2 text-center"
        style={{ background: ORANGE, color: BLACK, boxShadow: "0 10px 18px -10px rgb(0 0 0 / 0.5)" }}
        initial={still ? false : { rotate: -24 }}
        animate={{ rotate: [-24, 14, -8, 4, -2, 0] }}
        transition={still ? { duration: 0 } : { duration: 1.1, ease: "easeOut" }}
      >
        <span className="absolute top-1.5 left-1/2 size-2 -translate-x-1/2 rounded-full" style={{ background: WHITE, boxShadow: `inset 0 0 0 1.5px ${BLACK}` }} />
        <p className="text-[11px] leading-tight font-bold" style={mono}>
          {code}
        </p>
        <p className="text-[10px] leading-tight" style={mono}>
          <Q>{label}</Q>
        </p>
        <Barcode code={code} className="mt-1 h-4 w-full" />
      </motion.div>
    </div>
  );
}

export function QuoteGrammar() {
  const still = useMotionPaused();
  const items = featuredProjects;
  const [i, setI] = useState(0);
  const p = items[i];
  const go = (d: number) => setI((v) => (v + d + items.length) % items.length);

  const nav = [
    { label: "WORK", href: "#rack", icon: Cube },
    { label: "PROOF", href: "#proof", icon: Medal },
    { label: "CONTACT", href: `mailto:${site.email}`, icon: EnvelopeSimple },
  ];

  return (
    <div
      className="min-h-dvh selection:bg-[#FF5B14] selection:text-[#101010]"
      style={{ background: WHITE, color: BLACK, fontFamily: "var(--font-hanken)" }}
    >
      <div className="grid min-h-dvh grid-cols-1 border-[3px] desktop-sm:grid-cols-[248px_minmax(0,1fr)]" style={{ borderColor: BLACK }}>
        {/* Rail */}
        <aside className="flex flex-col border-b-[3px] desktop-sm:border-r-[3px] desktop-sm:border-b-0" style={{ borderColor: BLACK }}>
          <div className="flex items-start justify-between gap-4 p-5">
            <span className="border-[3px] px-3 py-1 text-[30px] leading-none font-black" style={{ ...display, borderColor: BLACK }}>
              AT
            </span>
            <span className="pt-1 text-[11px]" style={mono}>
              ©26
            </span>
          </div>
          <dl className="mx-5 border-[2px] p-3 text-[11px] leading-[1.7] uppercase" style={{ ...mono, borderColor: BLACK }}>
            <div className="flex gap-2"><dt>Object:</dt><dd>Developer</dd></div>
            <div className="flex gap-2"><dt>ID:</dt><dd>AT-26</dd></div>
            <div className="flex gap-2"><dt>Zone:</dt><dd>Full-stack + AI</dd></div>
          </dl>

          <nav aria-label="Zones" className="mt-6 hidden flex-col desktop-sm:flex">
            {nav.map(({ label, href, icon: Icon }) => (
              <a
                key={label}
                href={href}
                className="group flex items-center gap-4 border-l-[5px] border-transparent px-5 py-3 text-[22px] font-extrabold tracking-[0.02em] transition-colors hover:border-[#FF5B14]"
                style={display}
              >
                <Icon size={22} weight="bold" />
                <Q>{label}</Q>
              </a>
            ))}
          </nav>

          <div className="mt-auto hidden flex-col gap-3 p-5 desktop-sm:flex">
            <span aria-hidden className="h-px border-t-[2px] border-dashed" style={{ borderColor: BLACK }} />
            <div className="flex items-stretch border-[2px]" style={{ borderColor: BLACK }}>
              <p className="flex-1 p-2 text-[10px] leading-snug uppercase" style={mono}>
                Open to
                <br />
                freelance + full-time
              </p>
              <span aria-hidden className="w-14" style={hazard()} />
            </div>
            <p className="flex items-center gap-2 border-[2px] p-2 text-[10px] uppercase" style={{ ...mono, borderColor: BLACK }}>
              <span className="size-2 rounded-full" style={{ background: ORANGE }} />
              {items.length} products · all live
            </p>
          </div>
        </aside>

        {/* Main */}
        <main className="flex min-w-0 flex-col">
          {/* Top bar */}
          <div className="relative flex items-center gap-4 border-b-[3px] px-5 py-3 ipad:px-8" style={{ borderColor: BLACK }}>
            <IdentificationBadge size={26} weight="fill" style={{ color: ORANGE }} />
            <p className="text-[13px] leading-tight uppercase" style={mono}>
              <Q>{site.name}</Q> / 26
              <br />
              Full-stack + AI developer, CSE student
            </p>
          </div>

          {/* Hero: the headline and the item in hand */}
          <section className="grid flex-1 grid-cols-1 border-b-[3px] desktop-sm:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]" style={{ borderColor: BLACK }}>
            <div className="flex flex-col justify-center gap-7 px-5 py-10 ipad:px-8 desktop-sm:py-6">
              <h1 className="text-[17vw] leading-[0.84] font-black tracking-[-0.01em] uppercase ipad:text-[13vw] desktop-sm:text-[min(7.4vw,118px)]" style={display}>
                <span className="block">&quot;Planned.</span>
                <span className="block">Then</span>
                <span className="block">
                  shipped<span style={{ color: ORANGE }}>.</span>&quot;
                </span>
              </h1>
              <p className="max-w-[44ch] text-[16px] leading-relaxed" style={{ color: GREY }}>
                I&rsquo;m Anant. I plan a product on paper, build it end to end, and put it in front of real users. Four
                of them are live right now.
              </p>
              <div className="flex flex-wrap items-center gap-5">
                <div className="flex flex-col">
                  <a
                    href="#rack"
                    className="group inline-flex items-center gap-4 rounded-[6px] border-[3px] px-5 py-3 text-[19px] font-extrabold tracking-[0.03em] uppercase transition-transform active:translate-y-px"
                    style={{ ...display, background: ORANGE, borderColor: BLACK }}
                  >
                    <Q>See the work</Q>
                    <ArrowRight size={20} weight="bold" className="transition-transform group-hover:translate-x-1" />
                  </a>
                  <span aria-hidden className="mt-1.5 h-[10px] rounded-[2px]" style={hazard(BLACK, WHITE, 6)} />
                </div>
                <a href={`mailto:${site.email}`} className="inline-flex items-center gap-2 pb-4 text-[13px] uppercase underline decoration-2 underline-offset-4" style={mono}>
                  Email me <ArrowUpRight size={14} weight="bold" />
                </a>
              </div>
            </div>

            {/* The item in hand */}
            <div className="relative border-t-[3px] p-5 ipad:p-8 desktop-sm:border-t-0 desktop-sm:border-l-[3px]" style={{ borderColor: BLACK }}>
              <div className="relative h-full min-h-[320px] overflow-visible">
                {/* hanger rail */}
                <span aria-hidden className="absolute inset-x-6 top-0 h-[6px] rounded-full" style={{ background: BLACK }} />
                <figure className="relative mt-6 border-[3px] bg-black" style={{ borderColor: BLACK }}>
                  <Tag code={CODES[i]} label="LIVE" swingKey={p.slug} still={still} />
                  <div className="relative aspect-[16/10] overflow-hidden">
                    <Image key={p.slug} src={p.image} alt={`${p.name}, the live product`} fill priority sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover object-top" />
                  </div>
                  <figcaption className="flex items-center justify-between gap-3 border-t-[3px] px-4 py-3 text-[12px] uppercase" style={{ ...mono, background: WHITE, borderColor: BLACK }}>
                    <span className="truncate">
                      <Q>{p.name}</Q> · {p.domain}
                    </span>
                    <span>
                      {String(i + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}
                    </span>
                  </figcaption>
                </figure>
                <div className="mt-4 flex items-center justify-between gap-3">
                  <div className="flex gap-2">
                    <a href={p.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 border-[2px] px-3 py-2 text-[12px] uppercase hover:bg-[#101010] hover:text-[#F1F1EC]" style={{ ...mono, borderColor: BLACK }}>
                      Open live <ArrowUpRight size={14} weight="bold" />
                    </a>
                    <a href={p.repo} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 border-[2px] px-3 py-2 text-[12px] uppercase hover:bg-[#101010] hover:text-[#F1F1EC]" style={{ ...mono, borderColor: BLACK }}>
                      <GithubLogo size={14} weight="bold" /> Code
                    </a>
                  </div>
                  <div className="flex">
                    <button type="button" onClick={() => go(-1)} aria-label="Previous product" className="grid size-11 place-items-center border-[2px]" style={{ borderColor: BLACK }}>
                      <CaretLeft size={18} weight="bold" />
                    </button>
                    <button type="button" onClick={() => go(1)} aria-label="Next product" className="-ml-[2px] grid size-11 place-items-center border-[2px]" style={{ borderColor: BLACK, background: ORANGE }}>
                      <CaretRight size={18} weight="bold" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* The rack: every product as a label plate */}
          <section id="rack" aria-labelledby="rack-title" className="scroll-mt-4">
            <h2 id="rack-title" className="sr-only">
              Products
            </h2>
            <ul className="grid grid-cols-1 ipad:grid-cols-2 wide-lg:grid-cols-4">
              {items.map((it, k) => {
                const active = k === i;
                return (
                  <li key={it.slug} className="relative border-b-[3px] ipad:border-r-[3px] ipad:[&:nth-child(2n)]:border-r-0 wide-lg:[&:nth-child(2n)]:border-r-[3px] wide-lg:last:border-r-0" style={{ borderColor: BLACK }}>
                    <button
                      type="button"
                      onClick={() => setI(k)}
                      aria-pressed={active}
                      className="group flex w-full flex-col gap-3 p-5 text-left transition-colors ipad:p-6"
                      style={{ background: active ? BLACK : WHITE, color: active ? WHITE : BLACK }}
                    >
                      <span className="flex w-full items-center justify-between text-[11px] uppercase" style={mono}>
                        <span>ID: {CODES[k]}</span>
                        <span className="flex items-center gap-2">
                          {active && <span className="size-2.5 rounded-full" style={{ background: ORANGE }} />}
                          {active ? <Q>IN HAND</Q> : <Q>ON RACK</Q>}
                        </span>
                      </span>
                      <span className="text-[34px] leading-[0.9] font-black uppercase" style={display}>
                        <Q>{it.name}</Q>
                      </span>
                      <span className="text-[14px] leading-snug" style={{ color: active ? "#C9C9C2" : GREY }}>
                        {it.tagline}
                      </span>
                      <span className="mt-2 flex items-end justify-between gap-3">
                        <span className="text-[44px] leading-none font-black" style={{ ...display, color: active ? ORANGE : BLACK }}>
                          {it.headline.value}
                        </span>
                        <span className="max-w-[16ch] text-right text-[11px] leading-snug uppercase" style={mono}>
                          {it.headline.label}
                        </span>
                      </span>
                    </button>
                    <Link
                      href={`/work/${it.slug}`}
                      className="flex items-center justify-between border-t-[2px] border-dashed px-5 py-2.5 text-[11px] uppercase hover:underline ipad:px-6"
                      style={{ ...mono, borderColor: active ? "#3a3a36" : BLACK, background: active ? BLACK : WHITE, color: active ? WHITE : BLACK }}
                    >
                      Read the build <ArrowRight size={13} weight="bold" />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>

          {/* Proof */}
          <section id="proof" aria-labelledby="proof-title" className="grid border-b-[3px] ipad:grid-cols-3" style={{ borderColor: BLACK }}>
            <h2 id="proof-title" className="sr-only">
              Recognition
            </h2>
            {site.recognition.map((r, k) => (
              <div key={r.title} className="flex items-center gap-4 border-b-[3px] p-5 ipad:border-r-[3px] ipad:border-b-0 ipad:last:border-r-0 ipad:p-6" style={{ borderColor: BLACK }}>
                <span aria-hidden className="h-12 w-3 shrink-0" style={k === 1 ? { background: ORANGE } : hazard(BLACK, WHITE, 4)} />
                <p>
                  <span className="block text-[22px] leading-none font-extrabold uppercase" style={display}>
                    <Q>{r.title}</Q>
                  </span>
                  <span className="mt-1 block text-[12px] uppercase" style={{ ...mono, color: GREY }}>
                    {r.detail}
                  </span>
                </p>
              </div>
            ))}
          </section>
        </main>
      </div>
    </div>
  );
}
