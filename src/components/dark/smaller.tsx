"use client";

import { useRef } from "react";

import { gsap, useGSAP } from "@/components/stage/gsap";
import { smaller } from "@/lib/extras";
import { useMotionPaused } from "@/lib/motion-pref";
import { site } from "@/lib/site";

import { Film } from "./film";

/** Three smaller sites. Each screen switches on as it comes into view. */
export function Smaller() {
  const root = useRef<HTMLElement>(null);
  const still = useMotionPaused();
  useGSAP(
    () => {
      if (still) return;
      gsap.utils.toArray<HTMLElement>(".dk-frame", root.current).forEach((f) => {
        const tl = gsap.timeline({ scrollTrigger: { trigger: f, start: "top 72%", toggleActions: "play none none reverse" } });
        tl.from(f.querySelector(".dk-film"), { filter: "brightness(0.1) saturate(0.3)", duration: 1.1, ease: "power2.out", clearProps: "filter" }, 0);
        tl.from(f.querySelector(".dk-spill"), { opacity: 0, duration: 1.4, ease: "power1.out" }, 0.1);
      });
    },
    { scope: root, dependencies: [still], revertOnUpdate: true },
  );
  return (
    <section ref={root} id="smaller" className="dk-small" aria-labelledby="small-title">
      <h2 id="small-title">Three smaller ones</h2>
      <ul>
        {smaller.map((s) => (
          <li key={s.slug}>
            <div className="dk-frame">
              <span className="dk-spill" style={{ backgroundImage: `url(/reel/glow/${s.slug}.webp)` }} aria-hidden />
              <Film slug={s.slug} alt={`${s.name} home page`} sizes="(min-width: 900px) 56vw, 100vw" />
            </div>
            <div className="dk-words">
              <h3>{s.name}</h3>
              <p>
                {s.kind}. {s.about}
              </p>
              <p className="dk-go">
                <a className="dk-link" href={s.url} target="_blank" rel="noopener noreferrer">
                  Live site<span className="dk-sr"> of {s.name}</span>
                </a>
                <a className="dk-link" href={s.repo} target="_blank" rel="noopener noreferrer">
                  Code<span className="dk-sr"> for {s.name}</span>
                </a>
              </p>
            </div>
          </li>
        ))}
      </ul>
      <a className="dk-all" href={`${site.socials[0].href}?tab=repositories`} target="_blank" rel="noopener noreferrer">
        See all {site.publicRepos} public repositories
      </a>
    </section>
  );
}
