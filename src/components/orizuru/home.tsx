"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { ArrowDown, ArrowRight, ArrowUpRight, GithubLogo, LinkedinLogo, Pause, Play } from "@phosphor-icons/react";

import { setMotion, useMotionPaused, useMotionToggledOff } from "@/lib/motion-pref";
import { site } from "@/lib/site";

import { FOLD_WHITE, FOLDS, GOLD, INK_FADE, SUMI, VERMILION, VERMILION_DEEP, VERMILION_INK, WASHI, type Fold } from "./folds";
import { orizuruFonts } from "./fonts";
import { Crane, CraneMark, Creases, FoldShape, Sheet, Washi } from "./sheet";

/**
 * Home, as one sheet of vermilion washi folded into a crane. The plan is the
 * flat square, each live product is the next fold, and the crane at the end is
 * the invitation to write. Valley folds are dashed, mountain folds dash-dot,
 * and the gold dot only ever marks the fold you are on.
 */

const display = { fontFamily: "var(--font-tenor)" } as const;
const kanji = { fontFamily: "var(--font-mincho)" } as const;

const caps = "text-[13px] font-medium tracking-[0.18em] uppercase";

/* ------------------------------------------------------------- controls */

function PrimaryAction({ href, children, onVermilion = false, dot = false }: { href: string; children: React.ReactNode; onVermilion?: boolean; dot?: boolean }) {
  return (
    <a
      href={href}
      className={`group inline-flex h-13 items-center gap-3 px-6 text-[15px] font-medium tracking-[0.14em] uppercase transition-[background-color,transform] duration-200 active:translate-y-px ${
        onVermilion ? "bg-[#F7F4EF] text-[#B02C21] hover:bg-white" : "bg-[#B02C21] text-[#F7F4EF] hover:bg-[#9A251B]"
      }`}
    >
      {dot && <span aria-hidden className="size-3 rounded-full" style={{ background: GOLD }} />}
      {children}
    </a>
  );
}

function SecondaryAction({ href, children, external = false }: { href: string; children: React.ReactNode; external?: boolean }) {
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className="inline-flex h-13 items-center gap-2 border px-6 text-[15px] font-medium tracking-[0.14em] uppercase transition-colors duration-200 hover:bg-[#D83A2E]/[0.06]"
      style={{ borderColor: VERMILION, color: VERMILION_INK }}
    >
      {children}
    </a>
  );
}

function MotionSwitch({ onVermilion = false }: { onVermilion?: boolean }) {
  const paused = useMotionPaused();
  const toggledOff = useMotionToggledOff();
  const byOs = paused && !toggledOff;
  const label = byOs ? "Motion reduced by your system" : paused ? "Play motion" : "Pause motion";
  return (
    <button
      type="button"
      onClick={() => setMotion(toggledOff)}
      disabled={byOs}
      aria-pressed={paused}
      className={`inline-flex items-center gap-2 ${caps} text-[11px]! disabled:opacity-60`}
      style={{ color: onVermilion ? FOLD_WHITE : INK_FADE }}
    >
      {paused ? <Play size={12} weight="fill" /> : <Pause size={12} weight="fill" />}
      {label}
    </button>
  );
}

/* ------------------------------------------------------------------ nav */

function Nav() {
  return (
    <header className="sticky top-0 z-40 border-b backdrop-blur-[2px]" style={{ background: "rgb(247 244 239 / 0.94)", borderColor: "rgb(216 58 46 / 0.35)" }}>
      <div className="mx-auto flex h-16 max-w-[1360px] items-center gap-6 px-5 ipad:px-10">
        <a href="#top" className="flex items-center gap-3" aria-label={`${site.name}, home`}>
          <span className="relative grid size-9 place-items-center overflow-hidden" style={{ background: VERMILION }}>
            <Washi />
            <CraneMark onVermilion className="relative h-auto w-[82%]" />
          </span>
          <span className="text-[15px] tracking-[0.1em] whitespace-nowrap uppercase ipad:text-[17px] ipad:tracking-[0.16em]" style={display}>
            {site.name}
          </span>
        </a>
        <nav aria-label="Primary" className="ml-auto hidden items-center gap-8 ipad:flex">
          {[
            ["The folds", "#folds"],
            ["Recognition", "#recognition"],
          ].map(([label, href]) => (
            <a key={href} href={href} className={`${caps} underline-offset-[6px] hover:underline`} style={{ color: SUMI, textDecorationColor: VERMILION }}>
              {label}
            </a>
          ))}
        </nav>
        <a
          href={`mailto:${site.email}`}
          className="ml-auto inline-flex h-10 items-center gap-2.5 px-4 text-[13px] font-medium tracking-[0.14em] text-[#F7F4EF] uppercase hover:bg-[#9A251B] ipad:ml-0"
          style={{ background: VERMILION_DEEP }}
        >
          <span className="whitespace-nowrap">
            Write<span className="hidden ipad:inline"> to me</span>
          </span>
        </a>
      </div>
    </header>
  );
}

/* ----------------------------------------------------------------- hero */

function FoldNote({ fold, onNext }: { fold: Fold; onNext: () => void }) {
  const last = fold.id === "crane";
  return (
    <div aria-live="polite" className="flex flex-col">
      <p className="text-[64px] leading-none" style={{ ...display, color: VERMILION_INK }}>
        <span className="sr-only">Fold </span>
        {fold.n}
      </p>
      <p className="mt-3 flex items-baseline gap-3">
        <span lang="ja" className="text-[30px] leading-none font-medium" style={kanji}>
          {fold.kanji}
        </span>
        <span className="text-[14px] whitespace-nowrap" style={{ color: INK_FADE }}>
          {fold.romaji}, {fold.meaning}
        </span>
      </p>
      <p className="mt-4 text-[24px] leading-tight" style={display}>
        {fold.title}
      </p>
      <p className="mt-2 max-w-[24ch] text-[15px] leading-snug">{fold.line}</p>
      <div className="mt-5 flex flex-col items-start gap-3">
        {fold.id !== "plan" && (
          <a href={fold.href} className={`${caps} inline-flex items-center gap-2 whitespace-nowrap underline underline-offset-[6px]`} style={{ color: VERMILION_INK }}>
            {last ? "Write to me" : "Read this fold"}
            <ArrowRight size={14} weight="bold" />
          </a>
        )}
        <button type="button" onClick={onNext} className={`${caps} inline-flex items-center gap-2`} style={{ color: SUMI }}>
          {last ? "Start again" : "Next fold"}
          <ArrowRight size={14} weight="bold" />
        </button>
      </div>
    </div>
  );
}

function FoldStrip({ sel, pick }: { sel: number; pick: (k: number) => void }) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const onKey = (e: React.KeyboardEvent, k: number) => {
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const n = (k + d + FOLDS.length) % FOLDS.length;
    pick(n);
    refs.current[n]?.focus();
  };
  return (
    <section aria-labelledby="strip-title" className="mt-10 desktop-sm:mt-8">
      <div className="flex items-center gap-5">
        <h2 id="strip-title" className={caps} style={{ color: VERMILION_INK }}>
          Six folds, one sheet
        </h2>
        <span aria-hidden className="h-px flex-1" style={{ background: "rgb(216 58 46 / 0.4)" }} />
      </div>
      <ol className="mt-4 grid grid-cols-3 gap-3 ipad:grid-cols-6 ipad:gap-0">
        {FOLDS.map((f, k) => {
          const on = k === sel;
          return (
            <li key={f.id} className="relative ipad:pr-5 ipad:last:pr-0">
              {/* the dashed valley line between steps */}
              {k < FOLDS.length - 1 && (
                <span aria-hidden className="absolute top-1/2 right-0 hidden w-5 border-t border-dashed ipad:block" style={{ borderColor: VERMILION }} />
              )}
              <button
                ref={(el) => {
                  refs.current[k] = el;
                }}
                type="button"
                onClick={() => pick(k)}
                onKeyDown={(e) => onKey(e, k)}
                aria-pressed={on}
                aria-label={`Fold ${f.n}, ${f.title}`}
                className="relative flex w-full flex-col gap-2 border p-3 text-left transition-colors duration-200 hover:bg-white"
                style={{ borderColor: on ? VERMILION : WASHI, borderWidth: on ? 1.5 : 1, background: on ? "#FFFFFF" : "transparent" }}
              >
                <span className="flex items-center justify-between">
                  <span className="text-[17px] leading-none" style={{ ...display, color: VERMILION_INK }}>
                    {f.n}
                  </span>
                  {on ? (
                    <span aria-hidden className="size-2.5 rounded-full" style={{ background: GOLD }} />
                  ) : (
                    <span lang="ja" aria-hidden className="text-[13px] leading-none" style={{ ...kanji, color: INK_FADE }}>
                      {f.kanji}
                    </span>
                  )}
                </span>
                <span className="mx-auto aspect-square w-[64%] max-w-[76px]">
                  <FoldShape stage={k} solid={on} className="size-full" />
                </span>
                <span className="text-center text-[13px] leading-tight ipad:text-[14px]">{f.title}</span>
              </button>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

function Hero() {
  const [sel, setSel] = useState(0);
  const fold = FOLDS[sel];
  return (
    <section id="top" aria-labelledby="hero-title" className="mx-auto max-w-[1360px] scroll-mt-16 px-5 pt-10 pb-16 ipad:px-10 desktop-sm:pt-10">
      <div className="grid grid-cols-1 items-center gap-x-10 gap-y-10 desktop-sm:grid-cols-12">
        <div className="desktop-sm:col-span-6">
          <h1 id="hero-title" className="text-[clamp(52px,7.4vw,96px)] leading-[0.98] tracking-[-0.01em]" style={display}>
            From square
            <br />
            to shipped<span style={{ color: VERMILION }}>.</span>
          </h1>
          <p className="mt-7 max-w-[46ch] text-[19px] leading-[1.55]">
            I&rsquo;m {site.name}, a full-stack and AI developer and CSE student. Every product I build starts as one flat
            sheet of plans, then takes deliberate folds until it stands on its own. Four of them are live.
          </p>
          <div className="mt-9 flex flex-wrap gap-4">
            <PrimaryAction href="#folds" dot>
              Follow the folds <ArrowDown size={16} weight="bold" className="transition-transform group-hover:translate-y-0.5" />
            </PrimaryAction>
            <SecondaryAction href={`mailto:${site.email}`}>Write to me</SecondaryAction>
          </div>
        </div>

        <div className="flex flex-col gap-8 ipad:flex-row ipad:items-end desktop-sm:col-span-6 desktop-sm:justify-end">
          <div className="w-full max-w-[30rem] shrink-0 ipad:w-[min(28rem,50vh)]">
            <Sheet stage={sel} />
          </div>
          <FoldNote fold={fold} onNext={() => setSel((s) => (s + 1) % FOLDS.length)} />
        </div>
      </div>

      <FoldStrip sel={sel} pick={setSel} />
    </section>
  );
}

/* ---------------------------------------------------------------- folds */

function ProductFold({ fold, index }: { fold: Fold; index: number }) {
  const p = fold.project!;
  const flip = index % 2 === 1;
  return (
    <article
      id={`fold-${p.slug}`}
      aria-labelledby={`fold-${p.slug}-name`}
      className="grid scroll-mt-20 grid-cols-1 gap-x-10 gap-y-8 border-t border-dashed py-16 desktop-sm:grid-cols-12 desktop-sm:py-24"
      style={{ borderColor: "rgb(216 58 46 / 0.55)" }}
    >
      {/* the margin column: where in the sequence this is */}
      <div className={`order-1 flex items-start gap-6 desktop-sm:col-span-2 desktop-sm:flex-col desktop-sm:gap-4 ${flip ? "desktop-sm:order-3" : "desktop-sm:order-1"}`}>
        <p className="text-[64px] leading-none desktop-sm:text-[88px]" style={{ ...display, color: VERMILION_INK }}>
          {fold.n}
        </p>
        <div>
          <p lang="ja" className="text-[40px] leading-none font-medium desktop-sm:text-[52px]" style={kanji}>
            {fold.kanji}
          </p>
          <p className="mt-2 text-[14px]" style={{ color: INK_FADE }}>
            {fold.romaji}, {fold.meaning}
          </p>
        </div>
        <div className="ml-auto w-16 desktop-sm:ml-0 desktop-sm:w-24">
          <FoldShape stage={FOLDS.indexOf(fold)} solid={false} className="aspect-square w-full" />
        </div>
      </div>

      {/* the words */}
      <div className="order-3 flex flex-col desktop-sm:order-2 desktop-sm:col-span-4">
        <h3 id={`fold-${p.slug}-name`} className="text-[40px] leading-[1.02] desktop-sm:text-[52px]" style={display}>
          {p.name}
        </h3>
        <p className="mt-2 text-[18px]" style={{ color: INK_FADE }}>
          {p.tagline}
        </p>
        <p className="mt-7 flex flex-wrap items-baseline gap-x-4 gap-y-1">
          <span className="text-[64px] leading-none tabular-nums" style={{ ...display, color: VERMILION_INK }}>
            {p.headline.value}
          </span>
          <span className="max-w-[20ch] text-[16px] leading-snug">{p.headline.label}</span>
        </p>
        <p className="mt-6 max-w-[58ch] text-[17px] leading-[1.6]">{p.summary}</p>

        <h4 className={`${caps} mt-8`} style={{ color: VERMILION_INK }}>
          What this fold took
        </h4>
        <ol className="mt-3 flex flex-col">
          {p.build.map((b, k) => (
            <li key={b.title} className="flex gap-4 border-b border-dashed py-2.5 text-[16px]" style={{ borderColor: WASHI }}>
              <span className="w-5 shrink-0 tabular-nums" style={{ ...display, color: INK_FADE }}>
                {k + 1}
              </span>
              {b.title}
            </li>
          ))}
        </ol>
        <p className="mt-4 text-[14px]" style={{ color: INK_FADE }}>
          {p.stack.slice(0, 6).join(" · ")}
        </p>

        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
          <PrimaryAction href={p.url}>
            Open it live <ArrowUpRight size={15} weight="bold" />
          </PrimaryAction>
          <Link href={`/work/${p.slug}`} className={`${caps} underline underline-offset-[6px]`} style={{ color: VERMILION_INK }}>
            Read the build
          </Link>
          <a href={p.repo} target="_blank" rel="noopener noreferrer" className={`${caps} underline underline-offset-[6px]`} style={{ color: SUMI }}>
            Source
          </a>
        </div>
      </div>

      {/* the sheet, with the live product laid into it under a folded corner */}
      <div className={`order-2 desktop-sm:col-span-6 ${flip ? "desktop-sm:order-1" : "desktop-sm:order-3"}`}>
        <div className="relative overflow-hidden p-[7%]" style={{ background: VERMILION_DEEP }}>
          <Washi strength={0.6} />
          <Creases stage={FOLDS.indexOf(fold)} width={1} opacity={0.45} />
          <a href={p.url} target="_blank" rel="noopener noreferrer" aria-label={`Open ${p.name} live`} className="group relative block">
            <div className="relative aspect-[16/10] overflow-hidden bg-[#111]">
              <Image src={p.image} alt={`${p.name}, the live product`} fill sizes="(min-width: 1024px) 46vw, 100vw" className="object-cover object-top transition-transform duration-700 group-hover:scale-[1.015]" />
            </div>
            {/* the sheet's corner, folded up over the product: the white back of the paper */}
            <span
              aria-hidden
              className={`absolute -bottom-px size-[13%] transition-[width,height] duration-300 group-hover:size-[10%] ${flip ? "-left-px" : "-right-px"}`}
              style={{ clipPath: flip ? "polygon(0 0, 100% 100%, 0 100%)" : "polygon(100% 0, 100% 100%, 0 100%)", background: FOLD_WHITE }}
            >
              <Washi strength={0.8} className="mix-blend-multiply" />
            </span>
          </a>
          <p className="relative mt-4 flex items-center justify-between text-[13px] tracking-[0.12em] uppercase" style={{ color: FOLD_WHITE }}>
            <span>{p.domain}</span>
            <span>Live</span>
          </p>
        </div>
      </div>
    </article>
  );
}

function Folds() {
  const products = FOLDS.filter((f) => f.project);
  return (
    <section id="folds" aria-labelledby="folds-title" className="mx-auto max-w-[1360px] scroll-mt-16 px-5 pt-8 ipad:px-10">
      <div className="grid gap-6 pb-14 desktop-sm:grid-cols-12">
        <h2 id="folds-title" className="text-[48px] leading-none desktop-sm:col-span-6 desktop-sm:text-[72px]" style={display}>
          The folds
        </h2>
        <p className="max-w-[48ch] self-end text-[18px] leading-relaxed desktop-sm:col-span-5 desktop-sm:col-start-8">
          Four products, each one taken from a flat plan to something people use every day. Open any of them live; they are
          all running.
        </p>
      </div>
      {products.map((f, k) => (
        <ProductFold key={f.id} fold={f} index={k} />
      ))}
    </section>
  );
}

/* ---------------------------------------------------------- recognition */

function Recognition() {
  return (
    <section id="recognition" aria-labelledby="recognition-title" className="mx-auto max-w-[1360px] scroll-mt-16 px-5 py-16 ipad:px-10 desktop-sm:py-20">
      <div className="border-y py-10" style={{ borderColor: "rgb(216 58 46 / 0.55)" }}>
        <h2 id="recognition-title" className="text-[36px] leading-none desktop-sm:text-[44px]" style={display}>
          Recognition
        </h2>
        <ul className="mt-8 grid grid-cols-1 gap-y-6 ipad:grid-cols-2 desktop-sm:grid-cols-4">
          {[
            ...site.recognition.map((r) => ({ title: r.title, detail: r.detail, href: undefined as string | undefined })),
            { title: `${site.publicRepos} public repositories`, detail: "On GitHub, most of them shipped", href: site.socials[0].href },
          ].map((r, k) => (
            <li key={r.title} className={`flex flex-col gap-2 ${k > 0 ? "desktop-sm:border-l desktop-sm:border-dashed desktop-sm:pl-8" : ""} desktop-sm:pr-8`} style={{ borderColor: WASHI }}>
              <span className="text-[24px] leading-tight" style={display}>
                {r.href ? (
                  <a href={r.href} target="_blank" rel="noopener noreferrer" className="underline decoration-1 underline-offset-[6px] hover:decoration-2" style={{ textDecorationColor: VERMILION }}>
                    {r.title}
                  </a>
                ) : (
                  r.title
                )}
              </span>
              <span className="text-[16px]" style={{ color: INK_FADE }}>
                {r.detail}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- close */

function Close() {
  return (
    <section id="write" aria-labelledby="write-title" className="relative scroll-mt-16 overflow-hidden" style={{ background: VERMILION_DEEP, color: FOLD_WHITE }}>
      <Washi strength={0.6} />
      <Creases stage={4} width={1} opacity={0.18} />
      <div className="relative mx-auto grid max-w-[1360px] items-center gap-10 px-5 py-20 ipad:px-10 desktop-sm:grid-cols-12 desktop-sm:py-28">
        <div className="desktop-sm:col-span-7">
          <h2 id="write-title" className="text-[clamp(44px,6vw,88px)] leading-[1] tracking-[-0.01em]" style={display}>
            The next sheet is open.
          </h2>
          <p className="mt-6 max-w-[44ch] text-[19px] leading-[1.55]">
            Hiring for full-stack or AI work, or need a product taken from plan to launch? Send me the plan and I&rsquo;ll fold
            it into something people can use.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-4">
            <PrimaryAction href={`mailto:${site.email}`} onVermilion>
              {site.email}
            </PrimaryAction>
            <a href={site.socials[0].href} target="_blank" rel="noopener noreferrer" className={`${caps} inline-flex items-center gap-2 underline underline-offset-[6px]`}>
              <GithubLogo size={16} weight="bold" /> GitHub
            </a>
            <a href={site.socials[1].href} target="_blank" rel="noopener noreferrer" className={`${caps} inline-flex items-center gap-2 underline underline-offset-[6px]`}>
              <LinkedinLogo size={16} weight="bold" /> LinkedIn
            </a>
          </div>
        </div>
        <div className="mx-auto w-full max-w-[420px] desktop-sm:col-span-5">
          <Crane onVermilion className="h-auto w-full" />
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="mx-auto flex max-w-[1360px] flex-col gap-4 px-5 py-8 text-[14px] ipad:flex-row ipad:items-center ipad:px-10" style={{ color: INK_FADE }}>
      <p>
        {site.name}, 2026. Folded in Next.js.
      </p>
      <nav aria-label="Elsewhere" className="flex gap-6 ipad:ml-auto">
        {site.socials.map((s) => (
          <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" className="underline-offset-4 hover:underline" style={{ color: SUMI }}>
            {s.label}
          </a>
        ))}
      </nav>
      <MotionSwitch />
    </footer>
  );
}

/* ----------------------------------------------------------------- page */

export function OrizuruHome() {
  return (
    <div data-orizuru className={`${orizuruFonts} min-h-dvh`} style={{ background: FOLD_WHITE, color: SUMI, fontFamily: "var(--font-alegreya)" }}>
      <a href="#folds" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:bg-white focus:px-4 focus:py-2">
        Skip to the work
      </a>
      <Nav />
      <main>
        <Hero />
        <Folds />
        <Recognition />
        <Close />
      </main>
      <Footer />
    </div>
  );
}
