"use client";

import Image from "next/image";
import { useRef } from "react";

import { useMotionPaused } from "@/lib/motion-pref";
import { site } from "@/lib/site";

import { gsap, SplitText, useGSAP } from "./gsap";

/** About: a sentence that inks in as you read, and the podium he stood on. */
export function About() {
  const root = useRef<HTMLElement>(null);
  const still = useMotionPaused();
  useGSAP(
    () => {
      if (still) return;
      const split = SplitText.create(".ab-line", { type: "words" });
      gsap.fromTo(split.words, { opacity: 0.22 }, { opacity: 1, stagger: 0.1, ease: "none", scrollTrigger: { trigger: ".ab-line", start: "top 82%", end: "bottom 55%", scrub: true } });
      const tl = gsap.timeline({ scrollTrigger: { trigger: ".ab-podium", start: "top 72%", once: true } });
      tl.from(".ab-step", { scaleY: 0, transformOrigin: "50% 100%", duration: 0.8, stagger: 0.14, ease: "back.out(1.4)" })
        .from(".ab-flag", { scaleX: 0, transformOrigin: "0% 50%", duration: 0.7, ease: "elastic.out(1,0.6)" }, "-=0.3")
        .from(".ab-bit", { y: -70, x: 0, rotation: 0, scale: 0, transformOrigin: "50% 50%", duration: 0.9, stagger: 0.03, ease: "bounce.out" }, "-=0.6");
      gsap.from(".wl-facts li", { "--rule": 0, duration: 1, stagger: 0.12, ease: "glide", scrollTrigger: { trigger: ".wl-facts", start: "top 85%", once: true } });
      return () => split.revert();
    },
    { scope: root, dependencies: [still], revertOnUpdate: true },
  );
  return (
    <section ref={root} id="about" className="ab" aria-labelledby="about-title">
      <h2 id="about-title" className="ab-line">
        Before I write code I work out what a product has to survive: a launch-day crowd, a wrong answer from a model, a
        payment someone checks by hand. Then I build all of it and put it online.
      </h2>
      <div className="ab-grid">
        {site.portrait ? (
          <span className="ab-photo">
            <Image src={site.portrait} alt={site.name} fill sizes="(min-width: 1024px) 45vw, 100vw" />
          </span>
        ) : (
          <svg className="ab-podium" viewBox="0 0 640 420" role="img" aria-label="Podium: third place of 200+ teams at HackShodh 2026">
            <ellipse cx="320" cy="404" rx="300" ry="14" fill="#C3C9DF" />
            <path className="ab-step" fill="#FF9EDB" d="M40 250h180v154H40z" />
            <path className="ab-step" fill="#2CCBEA" d="M220 170h200v234H220z" />
            <path className="ab-step" fill="#FFD541" d="M420 300h180v104H420z" />
            <g fill="#12162B" textAnchor="middle" style={{ fontFamily: "var(--font-anybody)", fontWeight: 850 }}>
              <text x="130" y="350" fontSize="84">2</text>
              <text x="320" y="310" fontSize="120">1</text>
              <text x="510" y="386" fontSize="76">3</text>
            </g>
            <path stroke="#12162B" strokeWidth="8" strokeLinecap="round" d="M470 300V96" />
            <g className="ab-flag">
              <path fill="#2B3AE7" d="M474 100c50-22 80 20 140 0v84c-60 20-90-22-140 0z" />
              <text x="543" y="154" fontSize="28" fill="#fff" textAnchor="middle" style={{ fontFamily: "var(--font-anybody)", fontWeight: 850 }}>
                ANANT
              </text>
            </g>
            {[
              [436, 60, "#F0601F"],
              [520, 40, "#FFD541"],
              [600, 70, "#0C6344"],
              [390, 110, "#FF9EDB"],
              [420, 200, "#2CCBEA"],
              [622, 230, "#F0601F"],
              [560, 236, "#FF9EDB"],
              [356, 60, "#2B3AE7"],
            ].map(([x, y, c], i) => (
              <rect key={i} className="ab-bit" x={x} y={y} width="16" height="9" rx="2" fill={String(c)} transform={`rotate(${i * 47} ${x} ${y})`} />
            ))}
          </svg>
        )}
        <ul className="wl-facts">
          {site.recognition.map((r) => (
            <li key={r.title}>
              <strong>{r.title}</strong>
              <span>{r.detail}</span>
            </li>
          ))}
          <li>
            <strong>
              <a href={site.socials[0].href} target="_blank" rel="noopener noreferrer">
                {site.publicRepos} public repositories
              </a>
            </strong>
            <span>on GitHub</span>
          </li>
        </ul>
      </div>
    </section>
  );
}

/** The email address: letters stretch towards the pointer. */
export function BigEmail() {
  const root = useRef<HTMLAnchorElement>(null);
  const still = useMotionPaused();
  useGSAP(
    () => {
      const el = root.current;
      if (still || !el) return;
      const letters = gsap.utils.toArray<HTMLElement>("span", el);
      const shape = (w: (i: number) => number, duration: number, ease = "power3.out") =>
        gsap.to(letters, { "--w": (i: number) => w(i), duration, ease, overwrite: true });
      const onMove = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return;
        const mids = letters.map((l) => {
          const r = l.getBoundingClientRect();
          return r.left + r.width / 2;
        });
        const reach = el.clientWidth * 0.1;
        shape((i) => 55 + 62 * Math.exp(-(((mids[i] - e.clientX) / reach) ** 2)), 0.45);
      };
      const rest = () => shape(() => 66, 0.9, "elastic.out(1,0.5)");
      el.addEventListener("pointermove", onMove);
      el.addEventListener("pointerleave", rest);
      gsap.from(letters, { yPercent: 105, duration: 0.8, stagger: 0.022, ease: "back.out(1.5)", scrollTrigger: { trigger: el, start: "top 92%", once: true } });
      return () => {
        el.removeEventListener("pointermove", onMove);
        el.removeEventListener("pointerleave", rest);
      };
    },
    { scope: root, dependencies: [still], revertOnUpdate: true },
  );
  return (
    <a ref={root} className="cl-email" href={`mailto:${site.email}`} aria-label={site.email}>
      {site.email.split("").map((c, i) => (
        <span key={i} aria-hidden>
          {c}
        </span>
      ))}
    </a>
  );
}
