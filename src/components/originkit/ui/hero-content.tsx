import Link from "next/link";
import { ArrowUpRight, CaretRight, Stack } from "@phosphor-icons/react/dist/ssr";

import { featuredProjects } from "@/lib/projects";
import { site } from "@/lib/site";
import { DrawnMark } from "@/components/personal/scribble";

/**
 * Origin Kit hero-36 copy column, re-cut for the Work section.
 * Same column (387px on desktop, centred on phone and tablet), same badge,
 * headline, body, CTA row order; copy and surfaces are Cobalt Signal.
 * The project index under the CTAs is the keyboard and screen-reader route to
 * the case studies the sticker cards open on tap.
 */
export const HeroContent = () => (
  <div className="relative z-20 flex w-full flex-col items-center gap-[16px] text-center desktop-sm:w-[387px] desktop-sm:shrink-0 desktop-sm:items-start desktop-sm:text-left">
    <div className="flex w-full flex-col items-center gap-[14px] desktop-sm:items-start">
      <div className="inline-flex items-center rounded-full bg-line-strong p-[2px]">
        <div className="inline-flex items-center gap-[7px] rounded-full bg-ink-2 px-[10px] py-[4px] shadow-[inset_0_1px_0_rgb(255_255_255/0.06)]">
          <Stack size={16} weight="duotone" className="text-cobalt-hi" />
          <span className="text-[13px] leading-[1.5] font-medium whitespace-nowrap text-fg">
            {featuredProjects.length} shipped products
          </span>
        </div>
      </div>

      <h2 className="w-full font-display text-[40px] leading-[1.02] font-medium tracking-[-0.035em] text-fg ipad:text-[54px]">
        Things I&rsquo;ve{" "}
        <DrawnMark variant="circle" delay={0.3}>
          built
        </DrawnMark>
        ,
        <br />
        <span className="text-fg-muted">start to finish.</span>
      </h2>
    </div>

    <p className="max-w-[360px] text-[15px] leading-[1.6] text-fg-muted ipad:text-[16px]">
      Every one designed, coded and shipped by me. The cards are real stickers: peel them, toss
      them around, tap one to read how it was made.
    </p>

    <div className="flex flex-wrap items-center justify-center gap-3 desktop-sm:justify-start">
      <Link href="/work" className="btn btn-primary">
        All projects
        <CaretRight size={15} weight="bold" />
      </Link>
      <a href={site.socials[0].href} target="_blank" rel="noreferrer" className="btn btn-ghost">
        GitHub
        <ArrowUpRight size={15} />
      </a>
    </div>

    <ol className="mt-3 hidden w-full border-t border-line desktop-sm:block">
      {featuredProjects.map((p, i) => (
        <li key={p.slug} className="border-b border-line">
          <Link
            href={`/work/${p.slug}`}
            className="group flex items-center gap-3 py-2.5 text-[14px] text-fg-muted transition-colors duration-200 hover:text-fg"
          >
            <span className="font-mono text-[11px] text-fg-dim">{String(i + 1).padStart(2, "0")}</span>
            <span className="flex-1">{p.name}</span>
            <ArrowUpRight
              size={14}
              className="text-fg-dim transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-cobalt-hi"
            />
          </Link>
        </li>
      ))}
    </ol>
  </div>
);
