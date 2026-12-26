import { ArrowDownRight } from "@phosphor-icons/react/dist/ssr";

import { Backdrop } from "@/components/originkit/ui/backdrop";
import { LogoMarquee } from "@/components/originkit/ui/logo-marquee";
import { Orb } from "@/components/originkit/ui/orb";
import { DrawnArrow, DrawnMark, Scribble } from "@/components/personal/scribble";
import { Signature } from "@/components/personal/signature";
import { StickyNotes } from "@/components/personal/sticky-notes";

/**
 * Origin Kit hero-19 (Section26Hero), adapted for the portfolio.
 * Layout, layering, masks and the live particle orb are the original's.
 * Changes: the section's own nav is dropped for the site <Nav />, copy is
 * Anant's, the warm light rig is recoloured to Cobalt Signal and the display
 * face is Bricolage (font-display) instead of Instrument Serif.
 * Personality layer: his drawn signature, first-person copy, handwritten
 * notes and arrows, and the recommendation card re-imagined as draggable
 * sticky notes in the same spot.
 */

/** Public asset under /sections/hero-19/assets */
function asset(file: string) {
  return `/sections/hero-19/assets/${file}`;
}

/** Feathers the hand's top and base into the backdrop. */
const HAND_MASK =
  "linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.35) 7%, #000 20%, #000 86%, rgba(0,0,0,0.5) 95%, transparent 100%)";

export const Section26Hero = () => (
  <section id="top" className="relative min-h-dvh w-full overflow-hidden bg-ink-0">
    {/* Background runs edge to edge; only the composition below is capped */}
    <Backdrop />

    {/* Overlay wash across the bottom: evens out the seams between layers */}
    <div
      aria-hidden
      className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[38%] bg-linear-to-b from-transparent via-ink-0/25 to-ink-0/60 mix-blend-overlay"
    />

    {/* 402x874 stage: every layer is positioned against these coordinates */}
    {/* One surface: the hero's cobalt wash settles into the Work section's ink. */}
    <div
      aria-hidden
      className="pointer-events-none absolute inset-x-0 bottom-0 z-[15] h-24 bg-linear-to-b from-transparent to-ink-1 desktop-sm:h-32"
    />
    <div className="relative h-[874px] overflow-hidden ipad:h-[1133px] desktop-sm:h-dvh desktop-sm:min-h-[840px] ultrawide:mx-auto ultrawide:h-[1080px] ultrawide:max-w-[1920px]">
      {/* Headline + stack strip. Desktop anchors it to the bottom of the stage. */}
      <div className="pointer-events-none absolute top-[118px] left-1/2 z-20 flex w-[360px] [&_a]:pointer-events-auto [&_button]:pointer-events-auto -translate-x-1/2 flex-col items-center gap-7 ipad:top-[160px] ipad:w-[620px] desktop-sm:top-auto desktop-sm:bottom-33.5 desktop-sm:left-25 desktop-sm:w-auto desktop-sm:translate-x-0 desktop-sm:items-start desktop-sm:gap-10">
        <div className="flex flex-col items-center gap-4 text-center desktop-sm:w-[520px] desktop-sm:items-start full-hd:w-[640px] desktop-sm:text-left">
          <Signature className="h-[46px] w-auto ipad:h-[58px] desktop-sm:-ml-2 desktop-sm:h-[60px]" delay={0.1} />
          <h1 className="font-display text-[38px] leading-[1.02] font-medium tracking-[-0.035em] text-balance text-fg ipad:text-[54px] desktop-sm:text-[46px] desktop-sm:leading-[1.03] full-hd:text-[64px]">
            Hi, I&rsquo;m Anant.
            <span className="block text-fg-muted">
              I build AI products people{" "}
              <DrawnMark delay={1.2} className="text-fg">
                actually
              </DrawnMark>{" "}
              use.
            </span>
          </h1>
          <p className="max-w-[340px] text-[15px] leading-[1.5] text-fg-muted ipad:max-w-[520px] ipad:text-[17px] desktop-sm:max-w-[400px] full-hd:max-w-[470px]">
            Full-stack developer and CSE student. I take ideas from an empty repo to real users,
            with LLMs doing the heavy lifting inside.
          </p>
          <div className="mt-2 hidden flex-wrap gap-3 ipad:flex">
            <a href="#work" className="btn btn-primary">
              See the work
              <ArrowDownRight size={16} weight="bold" />
            </a>
            <a href="#contact" className="btn btn-ghost">
              Say hi
            </a>
          </div>
        </div>

        {/* Stack strip: continuous marquee, faded at both edges */}
        <div className="relative w-full">
          <span aria-hidden className="pointer-events-none absolute -top-[62px] left-[270px] hidden items-end gap-0.5 desktop-sm:flex">
            <Scribble rotate={-5} delay={2.1} className="text-[22px]">
              my daily drivers
            </Scribble>
            <DrawnArrow variant="swoop" flip rotate={-28} delay={2.6} className="relative top-[30px] -left-[4px] h-[36px] w-[48px]" />
          </span>
          <LogoMarquee />
        </div>
      </div>

      {/* Arcs + film grain (mobile / iPad), screen-blended so black drops out */}
      <img
        aria-hidden
        src={asset("arcs-texture.webp")}
        alt=""
        className="pointer-events-none absolute inset-0 z-0 block size-full max-w-none object-cover mix-blend-screen ipad:opacity-80 desktop-sm:hidden"
      />

      <div className="pointer-events-none absolute inset-0 z-10">
        <Orb />
      </div>

      {/* Hand */}
      <img
        aria-hidden
        src={asset("hand.webp")}
        alt=""
        className="pointer-events-none absolute top-[calc(50%+255px)] left-[calc(50%-4px)] z-10 h-[410px] w-[738px] max-w-none -translate-x-1/2 -translate-y-1/2 object-cover ipad:top-[894px] ipad:left-1/2 ipad:h-[502px] ipad:w-[902px] desktop-sm:top-auto desktop-sm:bottom-0 desktop-sm:h-auto desktop-sm:w-[86vw] desktop-sm:min-w-[1239px] desktop-sm:origin-bottom desktop-sm:scale-115 desktop-sm:translate-y-0 ultrawide:top-[384px] ultrawide:bottom-auto ultrawide:w-[1180px] ultrawide:min-w-0 ultrawide:scale-100"
        style={{ maskImage: HAND_MASK, WebkitMaskImage: HAND_MASK }}
      />

      {/* Handwritten aside pointing at the orb (it scatters away from the cursor) */}
      <div
        aria-hidden
        className="pointer-events-none absolute top-[150px] left-[calc(50%+190px)] z-30 hidden desktop-sm:block full-hd:top-[190px] full-hd:left-[calc(50%+230px)]"
      >
        <Scribble rotate={-7} delay={0.6} className="text-[30px]">
          poke it, it scatters
        </Scribble>
        <DrawnArrow variant="loop" delay={1.2} className="mt-1 -ml-[30px] h-[78px] w-[110px]" />
      </div>

      <StickyNotes />

      {/* Bottom light bloom, under the hand */}
      <div
        aria-hidden
        className="pointer-events-none absolute bottom-[-35.15px] left-[68.62px] z-0 h-[51.15px] w-[342.55px] blur-[18.083px] ipad:bottom-[-20.15px] ipad:left-[188.62px] desktop-sm:bottom-[-29px] desktop-sm:left-[calc(50%-81.5px)] desktop-sm:h-[99px] desktop-sm:w-[663px] desktop-sm:-translate-x-1/2 desktop-sm:blur-[35px]"
      >
        <div className="absolute inset-0 bg-[rgb(77_107_255/0.12)] backdrop-blur-[25.833px] desktop-sm:backdrop-blur-[50px]" />
      </div>

      {/* Cobalt haze over the wrist, painted after the hand */}
      <div
        aria-hidden
        className="pointer-events-none absolute bottom-[-29px] left-[calc(50%-51.5px)] z-20 hidden h-[99px] w-[663px] -translate-x-1/2 blur-[35px] desktop-sm:block"
      >
        <div
          className="absolute inset-0 backdrop-blur-[53.5px]"
          style={{
            backgroundImage:
              "linear-gradient(178.552deg, rgb(15 22 56 / 0.25) 28.846%, rgb(35 53 176 / 0.22) 92.813%)",
          }}
        />
      </div>
    </div>
  </section>
);
