import Image from "next/image";

import { projects } from "@/lib/projects";
import { site } from "@/lib/site";

import { Merged } from "./merged";
import { Path } from "./path";
import { ProjectLink } from "./project-link";
import { Shell } from "./shell";
import { Smaller } from "./smaller";
import { Stage } from "./stage";
import { Tools } from "./tools";

/** Stops: 0 opening, 1–6 products, 7 About in the dark, 8 the blank screen, 9 inside it. */
export function DarkHome() {
  return (
    <Shell className="is-home">
      <Stage>
        <section className="dk-open" data-stop="0,0.04" aria-labelledby="hero-title">
          <div className="dk-hold">
            <h1 id="hero-title">
              <span className="dk-name">{site.name}</span>
              <span className="dk-say">builds products and puts them online.</span>
            </h1>
            <p>Full-stack and AI developer, studying computer science at CSJMU in Kanpur. Every product here is live.</p>
          </div>
        </section>

        {projects.map((p, i) => (
          <section key={p.slug} id={p.slug} className="dk-work" data-stop={`${i + 0.97},${i + 1.03}`} aria-labelledby={`${p.slug}-t`}>
            <div className="dk-hold" data-cap>
              <div className="dk-shot">
                <Image
                  src={`/reel/${p.slug}.jpg`}
                  alt={`${p.name} home page`}
                  fill
                  loading={i ? "lazy" : "eager"}
                  sizes="(min-width: 1000px) 60vw, 100vw"
                />
              </div>
              <i className="dk-scrim" data-scrim aria-hidden />
              <h2 id={`${p.slug}-t`} data-big>
                {p.name}
              </h2>
              <div className="dk-cap">
                <p data-line>{p.tagline}.</p>
                <p data-line className="dk-fact">
                  {p.headline.value} {p.headline.label}
                </p>
                <p data-line className="dk-go">
                  <ProjectLink slug={p.slug} className="dk-btn">
                    How it was built
                  </ProjectLink>
                  <a className="dk-link" href={p.url} target="_blank" rel="noopener noreferrer">
                    Live site
                  </a>
                  <a className="dk-link" href={p.repo} target="_blank" rel="noopener noreferrer">
                    Code<span className="dk-sr"> for {p.name}</span>
                  </a>
                </p>
              </div>
            </div>
          </section>
        ))}

        <nav className="dk-ticks" aria-label="Products">
          {projects.map((p) => (
            <a key={p.slug} href={`#${p.slug}`} data-tick={p.slug}>
              <span>{p.name}</span>
            </a>
          ))}
        </nav>

        <div data-stop="7,7" data-long>
          <section id="about" className="dk-about" aria-label="About Anant">
            <p data-ink>
              I plan a product before I write it, then I put it in front of real people. Six are live, and their code is public. I’m in my third year
              of computer science in Kanpur. I came third of 200+ teams at HackShodh 2026, and I was on the core team that got 4,000 people through
              RoboRumble.
            </p>
          </section>
          <div className="dk-more">
            <Path />
            <Smaller />
            <Merged />
            <Tools />
          </div>
        </div>

        <section className="dk-last" data-stop="8,9" aria-labelledby="last-title">
          <div className="dk-hold" data-cap data-until="top -38%">
            <i className="dk-scrim" data-scrim aria-hidden />
            <h2 id="last-title" data-big>
              This one’s empty.
            </h2>
          </div>
        </section>
      </Stage>
    </Shell>
  );
}
