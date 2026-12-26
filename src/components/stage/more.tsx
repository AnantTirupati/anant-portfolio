"use client";

import Link from "next/link";
import { useRef, useState, ViewTransition } from "react";

import { fieldStyle } from "@/components/wall/palette";
import { getProject } from "@/lib/projects";
import { motionPaused, useMotionPaused } from "@/lib/motion-pref";

import { gsap, ScrollTrigger, useGSAP } from "./gsap";
import { Lip } from "./scene";

/** The other two products, side by side: a door with three keys, and a bidding line. */
export function More() {
  return (
    <section className="st-scene st-more" aria-label="Two more products" style={{ "--field": "#CDD3EA", "--on": "#12162B" } as React.CSSProperties}>
      <Lip />
      <Door />
      <Bids />
    </section>
  );
}

function Name({ slug }: { slug: string }) {
  const p = getProject(slug)!;
  return (
    <header>
      <ViewTransition name={`title-${slug}`} share="morph" default="none">
        <h2>
          <Link href={`/work/${slug}`} prefetch>{p.name}</Link>
        </h2>
      </ViewTransition>
      <p>{p.tagline}</p>
    </header>
  );
}

const ROOMS = [
  { id: "Client", sees: "Request and track projects", light: "#FFD541" },
  { id: "Intern", sees: "Ship deliverables", light: "#FF9EDB" },
  { id: "Admin", sees: "Run leads, budgets and cohorts", light: "#2CCBEA" },
];

function Door() {
  const [who, setWho] = useState(0);
  const still = useMotionPaused();
  const root = useRef<HTMLDivElement>(null);
  const room = ROOMS[who];
  useGSAP(
    () => {
      const d = still ? 0 : 1;
      gsap
        .timeline({ defaults: { overwrite: "auto" } })
        .fromTo(".dr-leaf", { scaleX: 1, skewY: 0, svgOrigin: "150 60" }, { scaleX: 0.2, skewY: 10, duration: d * 1, ease: "power3.inOut" })
        .fromTo(".dr-spill", { scaleX: 0.06, svgOrigin: "150 380", opacity: 0 }, { scaleX: 1, opacity: 1, duration: d * 1, ease: "power3.inOut" }, 0)
        .fromTo(".dr-person", { x: 60, opacity: 0 }, { x: 0, opacity: 1, duration: d * 0.6, ease: "glide" }, d * 0.5);
    },
    { scope: root, dependencies: [who, still] },
  );
  return (
    <div ref={root} className="st-half" style={fieldStyle("kaiketsutech")}>
      <Name slug="kaiketsutech" />
      <div className="st-chips" role="group" aria-label="Who is at the door">
        {ROOMS.map((r, i) => (
          <button key={r.id} type="button" className="st-chip" aria-pressed={i === who} onClick={() => setWho(i)}>
            {r.id}
          </button>
        ))}
      </div>
      <p className="st-answer" aria-live="polite">
        One login, a different room each. {room.sees}.
      </p>
      <svg viewBox="0 0 520 480" className="st-half-art" aria-hidden>
        <path className="dr-spill" d="M150 380h150l170 100H40z" fill={room.light} />
        <path d="M136 46h178v334H136z" fill="#12162B" />
        <path d="M150 60h150v320H150z" fill={room.light} />
        <g className="dr-person" fill="#12162B">
          <circle cx="238" cy="222" r="21" />
          <path d="M206 380V286a32 32 0 0 1 64 0v94h-24v-52h-16v52z" />
        </g>
        <g className="dr-leaf">
          <path d="M150 60h150v320H150z" fill="#2B3AE7" />
          <path d="M172 86h106v110H172zM172 220h106v134H172z" fill="#1B27B0" />
          <circle cx="284" cy="216" r="8" fill="#FFD541" />
        </g>
      </svg>
    </div>
  );
}

const ROUNDS = [
  [420, 385, 402],
  [396, 410, 348],
  [365, 392, 401],
];

function Bids() {
  const [round, setRound] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const still = useMotionPaused();
  const bids = ROUNDS[round];
  const best = Math.min(...bids);

  const { contextSafe } = useGSAP({ scope: root });
  const swing = contextSafe(() => {
    if (motionPaused()) return;
    gsap.fromTo(
      ".bd-tag",
      { y: -420, rotation: (i: number) => [16, -14, 18][i], transformOrigin: "50% -160px" },
      { y: 0, rotation: 0, duration: 1.5, ease: "elastic.out(1,0.45)", stagger: 0.12 },
    );
  });
  useGSAP(
    () => {
      if (still) return;
      ScrollTrigger.create({ trigger: root.current, start: "top 55%", once: true, onEnter: () => swing() });
    },
    { scope: root, dependencies: [still], revertOnUpdate: true },
  );
  return (
    <div ref={root} className="st-half" style={fieldStyle("medbids")}>
      <Name slug="medbids" />
      <div className="st-chips">
        <button
          type="button"
          className="st-chip"
          onClick={() => {
            setRound((round + 1) % ROUNDS.length);
            swing();
          }}
        >
          Ask for new bids
        </button>
      </div>
      <p className="st-answer" aria-live="polite">
        Pharmacies compete for one prescription. Best sample offer: ₹{best}.
      </p>
      <svg viewBox="0 0 520 480" className="st-half-art" aria-hidden>
        <path d="M20 40h480" stroke="#12162B" strokeWidth="10" strokeLinecap="round" />
        {bids.map((b, i) => {
          const win = b === best;
          const x = 92 + i * 168;
          const len = [120, 190, 84][i];
          return (
            <g key={i} className="bd-tag">
              <path d={`M${x} 40v${len}`} stroke="#12162B" strokeWidth="4" />
              <path d={`M${x} ${40 + len}l66 40v112h-132v-112z`} fill={win ? "#12162B" : "#fff"} />
              <circle cx={x} cy={72 + len} r="8" fill={win ? "#FF8A4F" : "#12162B"} />
              <text x={x} y={142 + len} textAnchor="middle" fontSize="42" fill={win ? "#FFD541" : "#12162B"} style={{ fontFamily: "var(--font-anybody)", fontWeight: 800, fontStretch: "80%" }}>
                ₹{b}
              </text>
              <text x={x} y={170 + len} textAnchor="middle" fontSize="17" fontWeight="700" fill={win ? "#fff" : "#12162B"}>
                {win ? "best offer" : `Pharmacy ${"ABC"[i]}`}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
