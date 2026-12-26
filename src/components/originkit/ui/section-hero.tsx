import { CardCluster } from "@/components/originkit/ui/card-cluster";
import { DashedBand } from "@/components/originkit/ui/dashed-band";
import { EdgeRulers } from "@/components/originkit/ui/edge-rulers";
import { HeroContent } from "@/components/originkit/ui/hero-content";
import { projects } from "@/lib/projects";
import { DrawnArrow, Scribble } from "@/components/personal/scribble";

/**
 * Origin Kit hero-36 (SectionHero), used as the portfolio's Work section.
 * The drafting-sheet layout is the original's: ticked rails, a header band,
 * the one-line strap, hairline, dashed cell band, the clear band holding the
 * copy column and the peelable card fan, and the closing dashed band.
 * Changes: the section's Navbar becomes a section header band (the site Nav is
 * global), paper colours become Cobalt Signal ink, and the cards are Anant's
 * projects. Tap a card to open its case study.
 */
export const SectionHero = () => (
  <section
    id="work"
    aria-label="Selected work"
    className="relative isolate flex min-h-dvh w-full flex-col overflow-hidden border-t border-line bg-ink-1"
  >
    {/*
      The 1920 cap on the drawing. It has to be a flex column in its own right:
      `<main>` is the column that fills the window, and everything below —
      the clear band taking the surplus, the closing band staying welded to the
      foot — is `flex-1` and `mt-auto` against *this* box, not against `<main>`.
      As a plain block it would hand every child its own height and the
      composition would stack from the top of a full-height sheet.
    */}
    <div className="mx-auto flex w-full max-w-[1920px] flex-1 flex-col">
      <EdgeRulers />

      {/* Section header band, in place of the original nav band. Opaque so the
          rails appear to start under its hairline, as in the original. */}
      <header className="relative z-30 flex h-[58px] w-full shrink-0 items-center justify-between border-b border-line bg-ink-1 px-[44px] ipad:h-[72px] ipad:px-[68px] desktop-sm:h-[92px] desktop-sm:px-[96px]">
        <p className="font-mono text-[12px] tracking-[0.16em] text-cobalt-hi uppercase">03 / All work</p>
        <p className="font-mono text-[12px] tracking-[0.08em] text-fg-dim">
          {projects.length} projects
        </p>
      </header>

      <p className="relative z-10 flex min-h-[48px] w-full shrink-0 items-center justify-center px-[40px] text-center text-[12px] leading-[1.5] font-medium text-fg-dim ipad:min-h-[55px] ipad:text-[14px] desktop-sm:min-h-[50px]">
        Built for clients, for a national robotics fest, and for more than one hackathon.
      </p>

      {/*
  The header hairline. Figma runs it rail-to-rail on desktop and edge-to-edge
  on the two smaller frames, which is the one thing that differs between
  them, so it is a margin and not a separate element per breakpoint. It is
  also the top edge of the band below it — that band closes each of its rows
  rather than opening them, so this line is the row-zero rule and no dashed
  rule is drawn over it.
*/}
      <span
        aria-hidden
        className="relative z-0 block h-px shrink-0 bg-line desktop-sm:mx-[72px]"
      />

      <DashedBand
        edge="top"
        className="mx-[32px] h-[92px] ipad:mx-[52px] ipad:h-[112px] desktop-sm:mx-[72px]"
      />

      {/*
  Figma's clear space is 585 / 783 / 412, less the 2px the hairline and the
  band's first row take back from it — the frames overlap the grid's top
  edge onto the hairline and this column does not, so the floor is stated
  net of that and the three frames come out at exactly 874 / 1133 / 778.
*/}
      <div className="relative z-10 flex min-h-[583px] flex-1 justify-center ipad:min-h-[781px] desktop-sm:max-h-[774px] desktop-sm:min-h-[410px]">
        {/*
    The cap lives on its own element so the row's percentage margins have
    something bounded to resolve against — percentage padding resolves
    against the containing block, not the padded element, so writing both on
    one div would measure them off the full viewport.
  */}
        <div className="flex w-full max-w-[402px] ipad:max-w-[744px] desktop-sm:max-w-none">
          <div className="relative flex w-full flex-col items-center justify-between px-[30px] pt-[29px] pb-[36px] ipad:px-[52px] ipad:pt-[38px] ipad:pb-[53px] desktop-sm:flex-row desktop-sm:items-center desktop-sm:px-0 desktop-sm:pt-0 desktop-sm:pb-0 desktop-sm:pl-[6.333%] desktop-sm:pr-[13.792%]">
            {/*
        Figma hangs this rule off the right edge of the copy column and runs
        it the full height of the clear band — it is the column's own trailing
        rule, not a grid line, which is why it is measured from the copy and
        travels with it rather than landing on a cell boundary. Desktop only;
        neither smaller frame draws it.
      */}
            <span
              aria-hidden
              className="pointer-events-none absolute inset-y-0 hidden w-px bg-line desktop-sm:block"
              style={{ left: "calc(8.333% + 387px)" }}
            />

            <HeroContent />
            <CardCluster />

            {/* Handwritten asides on the sticker fan */}
            <div aria-hidden className="pointer-events-none absolute top-[6%] right-[6%] z-30 hidden items-start gap-1 desktop-sm:flex">
              <DrawnArrow variant="swoop" delay={0.7} className="mt-8 h-[56px] w-[80px]" />
              <Scribble rotate={-6} delay={0.2} className="text-[28px]">
                go on, peel one off
              </Scribble>
            </div>
            <div aria-hidden className="pointer-events-none absolute right-[10%] bottom-[5%] z-30 hidden items-end gap-1 desktop-sm:flex">
              <Scribble rotate={4} delay={1.1} className="text-[24px]">
                tap = case study
              </Scribble>
            </div>
          </div>
        </div>
      </div>

      {/*
        `mt-auto` is what keeps this band welded to the foot once the clear band
        stops growing. Below the cap the clear band is still taking every spare
        pixel and there is nothing for the margin to collect; past it the surplus
        has to land somewhere, and the one place it can go without moving a rule
        the design draws is here, as sheet between the composition and the
        closing band.
      */}
      <DashedBand
        edge="bottom"
        className="mx-[32px] h-[92px] ipad:mx-[52px] ipad:h-[112px] desktop-sm:mx-[72px] desktop-sm:mt-auto desktop-sm:h-[113px]"
      />
    </div>
  </section>
);
