"use client";

import { useState } from "react";
import { DrawnArrow, DrawnMark, Scribble } from "@/components/personal/scribble";

import CoinburstLattice from "@/components/originkit/ui/coinburst-lattice";
import TactileButton from "@/components/originkit/ui/tactile-button";
import { projects } from "@/lib/projects";

/**
 * Origin Kit cta-03 (SectionCta), adapted. The coin lattice and the tactile
 * button are the original components, untouched apart from colour props; the
 * lattice reports each burst, and the ticker steps through the projects built
 * so far on every burst.
 */
type SectionCtaProps = {
  eyebrow?: string;
  title?: React.ReactNode;
  body?: string;
  cta?: { label: string; href: string };
  fine?: { strong: string; rest: string };
  /** Project slugs to leave out of the ticker (the page you are on, the one up next). */
  skip?: string[];
};

export function SectionCta({
  eyebrow = "Open to work",
  title = (
    <>
      Got something that needs <DrawnMark delay={0.3}>shipping</DrawnMark>?
    </>
  ),
  body = "A freelance build, an AI feature inside your app, or a seat on your team. Tell me what you're making and where it needs to go. I'd genuinely love to hear about it.",
  cta = { label: "Start a conversation", href: "#contact" },
  fine = { strong: "Freelance or full-time", rest: "Remote-friendly" },
  skip,
}: SectionCtaProps) {
  const [shown, setShown] = useState(0);
  const pool = projects.filter((p) => !skip?.includes(p.slug));
  const current = pool[shown % pool.length];

  return (
    <div className="cta-03">
      <section className="cta" aria-label="Work together">
        <div className="card">
          <div>
            <p className="eyebrow">
              <i />
              {eyebrow}
            </p>
            <h2>{title}</h2>
            <p>{body}</p>
            <div className="actions">
              <div id="open">
                <TactileButton
                  label={cta.label}
                  font={{
                    fontFamily: "var(--font-geist-sans), sans-serif",
                    fontWeight: 600,
                    fontSize: 16,
                    letterSpacing: "-0.01em",
                  }}
                  colors={{
                    fill: "#4D6BFF",
                    hoverFill: "#6680FF",
                    textColor: "#FFFFFF",
                    hoverTextColor: "#FFFFFF",
                  }}
                  addIcon={true}
                  icon={{
                    side: "right",
                    size: 18,
                    type: "symbol",
                    symbol: "→",
                    color: "#FFFFFF",
                    hoverColor: "#FFFFFF",
                    padding: 0,
                    rounded: 0,
                    image: "",
                  }}
                  gap={10}
                  rounded={100}
                  padding="18px 28px 18px 30px"
                  base={{ color: "#2335B0", offsetX: 0, offsetY: 7 }}
                  link={cta.href}
                  newTab={false}
                  style={{ minWidth: 0, minHeight: 0 }}
                />
              </div>
              <span className="fine">
                <b>{fine.strong}</b>
                {fine.rest}
              </span>
            </div>
          </div>
          <div className="coins">
            {/* Portfolio: handwritten nudge toward the coin cube */}
            <span
              aria-hidden
              className="pointer-events-none absolute top-[54px] left-[4%] z-10 hidden items-start gap-1 ipad:flex"
            >
              <Scribble rotate={-6} delay={0.3} className="text-[26px]">
                click the cube. go on.
              </Scribble>
              <DrawnArrow variant="swoop" flip rotate={8} delay={0.9} className="mt-7 h-[50px] w-[70px]" />
            </span>
            <div id="cube" aria-label="A cube of coins: drag or click to scatter it, it stacks back together">
              <CoinburstLattice
                background="#12151C"
                colorA="#4D6BFF"
                colorB="#93A6FF"
                colorC="#E8EBF2"
                speed={40}
                scale={100}
                scatter={60}
                dragSens={100}
                hover={45}
                onBurst={(n) => setShown(n)}
                style={{ width: "100%", height: "100%", minWidth: 0, minHeight: 0 }}
              />
            </div>
            <div className="ticker" aria-live="polite">
              Also built
              <b>{current.name}</b>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
