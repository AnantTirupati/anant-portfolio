"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

import { useMotionPaused } from "@/lib/motion-pref";
import { getProject } from "@/lib/projects";
import { site } from "@/lib/site";

/**
 * Direction I: his room. The profile is a small isometric room he has
 * furnished with his own work: NutriSafe on the desk monitor, the RoboRumble
 * poster on the wall, an AI PPT deck on the projector screen, LeadGen Pro on
 * the laptop, his recognition on the shelf and a guest book by the door.
 * Clicking anything in the room opens it in the panel beside it, where the
 * facts and links live. The room stays whole at every size; panels restack.
 */

const OUT = "#5B4A60";
const CORAL = "#F2545B";
const INK = "#3B2F40";
const SOFT = "#7A6B7E";

const rounded = { fontFamily: "var(--font-rounded)" } as const;

/* ------------------------------------------------------------ iso geometry */

const U = 26;
const K = 0.866 * U;
const P = (x: number, y: number, z: number) => [(x - y) * K, (x + y) * 0.5 * U - z * U] as const;
const pts = (...ps: (readonly [number, number])[]) => ps.map((p) => p.join(",")).join(" ");

type Tone = [top: string, right: string, front: string];

/** A box whose two visible sides face +x (right) and +y (front-left). */
function Box({ x, y, z, w, d, h, tone }: { x: number; y: number; z: number; w: number; d: number; h: number; tone: Tone }) {
  const [top, xFace, yFace] = tone;
  return (
    <g stroke={OUT} strokeWidth={1.1} strokeLinejoin="round">
      <polygon points={pts(P(x + w, y, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x + w, y, z + h))} fill={xFace} />
      <polygon points={pts(P(x, y + d, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x, y + d, z + h))} fill={yFace} />
      <polygon points={pts(P(x, y, z + h), P(x + w, y, z + h), P(x + w, y + d, z + h), P(x, y + d, z + h))} fill={top} />
    </g>
  );
}

/** An image laid on a plane that faces +y (reads left to right along +x). */
function FaceY({ src, x, y, z, w, h }: { src: string; x: number; y: number; z: number; w: number; h: number }) {
  const [e, f] = P(x, y, z + h);
  return (
    <image
      href={src}
      width={w * 100}
      height={h * 100}
      preserveAspectRatio="xMidYMin slice"
      transform={`matrix(${K / 100} ${(0.5 * U) / 100} 0 ${U / 100} ${e} ${f})`}
    />
  );
}

/** An image on a plane that faces +x (reads left to right along -y). */
function FaceX({ src, x, y, z, w, h }: { src: string; x: number; y: number; z: number; w: number; h: number }) {
  const [e, f] = P(x, y + w, z + h);
  return (
    <image
      href={src}
      width={w * 100}
      height={h * 100}
      preserveAspectRatio="xMidYMin slice"
      transform={`matrix(${K / 100} ${(-0.5 * U) / 100} 0 ${U / 100} ${e} ${f})`}
    />
  );
}

/** A rounded name tag floating over an object. */
function Tag({ at, label, on }: { at: readonly [number, number]; label: string; on: boolean }) {
  const w = label.length * 6.6 + 18;
  return (
    <g transform={`translate(${at[0] - w / 2} ${at[1] - 26})`} style={{ pointerEvents: "none" }}>
      <rect className="tag-rect" width={w} height={20} rx={10} fill={on ? CORAL : "#fff"} stroke={OUT} strokeWidth={1.1} />
      <text x={w / 2} y={14} textAnchor="middle" fontSize={11} fontWeight={700} fill={on ? "#fff" : INK} style={rounded}>
        {label}
      </text>
    </g>
  );
}

/* ------------------------------------------------------------------ things */

type ThingId = "nutrisafe" | "roborumble" | "ai-ppt-maker" | "leadgen-pro" | "shelf" | "guestbook";

const THINGS: { id: ThingId; label: string; where: string }[] = [
  { id: "nutrisafe", label: "NutriSafe", where: "On the desk monitor" },
  { id: "roborumble", label: "RoboRumble 3.0", where: "The poster on the wall" },
  { id: "ai-ppt-maker", label: "AI PPT Maker", where: "On the projector screen" },
  { id: "leadgen-pro", label: "LeadGen Pro", where: "Open on the laptop" },
  { id: "shelf", label: "Shelf", where: "The shelf" },
  { id: "guestbook", label: "Guest book", where: "By the door" },
];

function Thing({
  id,
  label,
  on,
  onPick,
  tag,
  still,
  children,
}: {
  id: ThingId;
  label: string;
  on: boolean;
  onPick: (id: ThingId) => void;
  tag: readonly [number, number];
  still: boolean;
  children: React.ReactNode;
}) {
  return (
    <g
      role="button"
      tabIndex={0}
      aria-label={label}
      aria-pressed={on}
      onClick={() => onPick(id)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onPick(id);
        }
      }}
      className="cursor-pointer outline-none [&:focus-visible_.tag-rect]:stroke-[#1A3BA8] [&:focus-visible_.tag-rect]:stroke-[3px]"
      style={{ transform: on ? "translateY(-4px)" : undefined, transition: still ? "none" : "transform 380ms cubic-bezier(.3,1.6,.5,1)" }}
    >
      {children}
      <Tag at={tag} label={label} on={on} />
    </g>
  );
}

function RoomScene({ sel, pick, still }: { sel: ThingId; pick: (id: ThingId) => void; still: boolean }) {
  const floor = pts(P(0, 0, 0), P(10, 0, 0), P(10, 10, 0), P(0, 10, 0));
  const leftWall = pts(P(0, 0, 0), P(0, 10, 0), P(0, 10, 7), P(0, 0, 7));
  const rightWall = pts(P(0, 0, 0), P(10, 0, 0), P(10, 0, 7), P(0, 0, 7));
  const img = (slug: string) => getProject(slug)!.image;

  return (
    <svg viewBox="-272 -205 544 500" className="h-auto w-full" role="group" aria-label="Anant's room. Each object opens a project.">
      <defs>
        <pattern id="dots" width="14" height="14" patternUnits="userSpaceOnUse">
          <circle cx="3" cy="3" r="1.6" fill="#EFB9CB" />
          <circle cx="10" cy="10" r="1.6" fill="#EFB9CB" />
        </pattern>
        <pattern id="stripes" width="12" height="12" patternUnits="userSpaceOnUse">
          <rect width="12" height="12" fill="#DCE6F6" />
          <rect width="5" height="12" fill="#D0DCF1" />
        </pattern>
      </defs>

      {/* Shell */}
      <polygon points={leftWall} fill="#F8DCE6" stroke={OUT} strokeWidth={1.2} strokeLinejoin="round" />
      <polygon points={leftWall} fill="url(#dots)" />
      <polygon points={rightWall} fill="url(#stripes)" stroke={OUT} strokeWidth={1.2} strokeLinejoin="round" />
      <polygon points={floor} fill="#F1E2C6" stroke={OUT} strokeWidth={1.2} strokeLinejoin="round" />
      {Array.from({ length: 9 }, (_, i) => (
        <line key={i} x1={P(0, i + 1, 0)[0]} y1={P(0, i + 1, 0)[1]} x2={P(10, i + 1, 0)[0]} y2={P(10, i + 1, 0)[1]} stroke="#E1CDA8" strokeWidth={1} />
      ))}
      {/* skirting */}
      <polygon points={pts(P(0, 0, 0), P(10, 0, 0), P(10, 0, 0.35), P(0, 0, 0.35))} fill="#fff" stroke={OUT} strokeWidth={1} />
      <polygon points={pts(P(0, 0, 0), P(0, 10, 0), P(0, 10, 0.35), P(0, 0, 0.35))} fill="#fff" stroke={OUT} strokeWidth={1} />

      {/* Window on the right wall */}
      <polygon points={pts(P(1.3, 0, 4.0), P(4.3, 0, 4.0), P(4.3, 0, 6.2), P(1.3, 0, 6.2))} fill="#BFE3F5" stroke={OUT} strokeWidth={1.2} />
      <line x1={P(2.8, 0, 4)[0]} y1={P(2.8, 0, 4)[1]} x2={P(2.8, 0, 6.2)[0]} y2={P(2.8, 0, 6.2)[1]} stroke={OUT} strokeWidth={1.2} />

      {/* Rug */}
      <Box x={3.2} y={3.8} z={0} w={4.2} d={3.6} h={0.06} tone={["#FFC7D3", "#F2A9BA", "#F2A9BA"]} />

      {/* Poster: RoboRumble */}
      <Thing id="roborumble" label="RoboRumble" on={sel === "roborumble"} onPick={pick} tag={P(7.6, 0, 6.0)} still={still}>
        <polygon points={pts(P(5.9, 0.02, 3.2), P(9.3, 0.02, 3.2), P(9.3, 0.02, 5.55), P(5.9, 0.02, 5.55))} fill="#fff" stroke={OUT} strokeWidth={1.2} />
        <FaceY src={img("roborumble")} x={6.05} y={0.03} z={3.32} w={3.1} h={1.94} />
      </Thing>

      {/* Projector screen: AI PPT Maker */}
      <Thing id="ai-ppt-maker" label="AI PPT Maker" on={sel === "ai-ppt-maker"} onPick={pick} tag={P(0, 4.1, 5.5)} still={still}>
        <polygon points={pts(P(0.02, 2.0, 2.55), P(0.02, 6.2, 2.55), P(0.02, 6.2, 5.2), P(0.02, 2.0, 5.2))} fill="#fff" stroke={OUT} strokeWidth={1.2} />
        <FaceX src={img("ai-ppt-maker")} x={0.03} y={2.15} z={2.72} w={3.9} h={2.4} />
        <Box x={0} y={1.85} z={5.2} w={0.3} d={4.5} h={0.18} tone={["#E9E4EE", "#D6CEDD", "#CFC6D7"]} />
      </Thing>

      {/* Shelf of recognition */}
      <Thing id="shelf" label="Shelf" on={sel === "shelf"} onPick={pick} tag={P(0, 8.2, 4.9)} still={still}>
        <Box x={0} y={6.9} z={3.3} w={0.9} d={2.6} h={0.14} tone={["#E2B98D", "#C99A6B", "#D3A677"]} />
        <Box x={0.2} y={7.1} z={3.44} w={0.45} d={0.45} h={0.75} tone={["#FFE08A", "#F2C24B", "#F6CF63"]} />
        <Box x={0.2} y={7.95} z={3.44} w={0.5} d={0.32} h={0.55} tone={["#B8CCFF", "#8FA9F2", "#A2B8F7"]} />
        <Box x={0.2} y={8.7} z={3.44} w={0.42} d={0.42} h={0.62} tone={["#FFC7D3", "#F29AAE", "#F7B0C0"]} />
      </Thing>

      {/* Desk and monitor: NutriSafe */}
      <Thing id="nutrisafe" label="NutriSafe" on={sel === "nutrisafe"} onPick={pick} tag={P(3.3, 0.7, 4.85)} still={still}>
        <Box x={1.0} y={0.3} z={0} w={0.28} d={1.9} h={2.0} tone={["#E2B98D", "#C99A6B", "#D3A677"]} />
        <Box x={5.0} y={0.3} z={0} w={0.28} d={1.9} h={2.0} tone={["#E2B98D", "#C99A6B", "#D3A677"]} />
        <Box x={1.0} y={0.3} z={2.0} w={4.28} d={1.9} h={0.26} tone={["#F0CFA6", "#D3A677", "#DDB283"]} />
        <Box x={3.0} y={0.75} z={2.26} w={0.5} d={0.32} h={0.55} tone={["#7B6E82", "#5E5266", "#6A5E72"]} />
        <Box x={1.9} y={0.62} z={2.8} w={2.7} d={0.14} h={1.75} tone={["#7B6E82", "#5E5266", "#4E4356"]} />
        <FaceY src={img("nutrisafe")} x={2.0} y={0.77} z={2.9} w={2.5} h={1.56} />
        <Box x={2.2} y={1.35} z={2.26} w={1.9} d={0.5} h={0.08} tone={["#fff", "#E5DEE9", "#EDE7F0"]} />
      </Thing>

      {/* Cabinet and laptop: LeadGen Pro */}
      <Thing id="leadgen-pro" label="LeadGen Pro" on={sel === "leadgen-pro"} onPick={pick} tag={P(8.4, 1.1, 3.2)} still={still}>
        <Box x={7.0} y={0.3} z={0} w={2.6} d={1.6} h={1.75} tone={["#C8E6CB", "#9CC5A1", "#AED3B2"]} />
        <line x1={P(7.0, 1.9, 0.9)[0]} y1={P(7.0, 1.9, 0.9)[1]} x2={P(9.6, 1.9, 0.9)[0]} y2={P(9.6, 1.9, 0.9)[1]} stroke={OUT} strokeWidth={1} />
        <Box x={7.5} y={0.8} z={1.75} w={1.6} d={0.95} h={0.07} tone={["#E9E4EE", "#BDB3C6", "#CFC6D7"]} />
        <Box x={7.5} y={0.72} z={1.82} w={1.6} d={0.08} h={1.0} tone={["#BDB3C6", "#A99FB3", "#7B6E82"]} />
        <FaceY src={img("leadgen-pro")} x={7.57} y={0.81} z={1.88} w={1.46} h={0.9} />
      </Thing>

      {/* Chair */}
      <Box x={2.6} y={2.5} z={0} w={1.4} d={1.3} h={1.05} tone={["#FFB3C1", "#F08EA2", "#F59FB1"]} />
      <Box x={2.6} y={3.6} z={1.05} w={1.4} d={0.22} h={1.4} tone={["#FFB3C1", "#F08EA2", "#F59FB1"]} />

      {/* Guest book on a stand, by the door */}
      <Thing id="guestbook" label="Guest book" on={sel === "guestbook"} onPick={pick} tag={P(0.9, 8.9, 2.4)} still={still}>
        <Box x={0.45} y={8.45} z={0} w={0.9} d={0.9} h={1.55} tone={["#E2B98D", "#C99A6B", "#D3A677"]} />
        <Box x={0.4} y={8.4} z={1.55} w={1.0} d={1.0} h={0.16} tone={["#fff", "#F2545B", "#F47A80"]} />
      </Thing>

      {/* Plant */}
      <Box x={8.6} y={7.8} z={0} w={0.9} d={0.9} h={0.85} tone={["#F7C7A0", "#E4A57A", "#EDB389"]} />
      <Box x={8.35} y={7.55} z={0.85} w={1.4} d={1.4} h={1.3} tone={["#A9DDA2", "#79BE73", "#8ECC88"]} />
    </svg>
  );
}

/* -------------------------------------------------------------------- page */

export function Room() {
  const still = useMotionPaused();
  const [sel, setSel] = useState<ThingId>("nutrisafe");
  const thing = THINGS.find((t) => t.id === sel)!;
  const project = sel === "shelf" || sel === "guestbook" ? null : getProject(sel)!;

  return (
    <div className="min-h-dvh overflow-x-clip" style={{ background: "#FBF3EC", color: INK, ...rounded }}>
      <div className="mx-auto grid max-w-[1400px] gap-6 p-4 ipad:p-8 desktop-sm:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] desktop-sm:items-start">
        {/* The room */}
        <section aria-labelledby="room-title" className="rounded-[24px] border-2 bg-white p-4 ipad:p-6" style={{ borderColor: OUT }}>
          <header className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h1 id="room-title" className="text-[30px] leading-tight font-extrabold ipad:text-[40px]">
                {site.name}&rsquo;s room
              </h1>
              <p className="mt-1 text-[15px]" style={{ color: SOFT }}>
                Full-stack and AI developer, CSE student. Everything in here is something he shipped. Click around.
              </p>
            </div>
            <p className="flex items-center gap-2 rounded-full border-2 px-3 py-1 text-[13px] font-bold" style={{ borderColor: OUT }}>
              <svg aria-hidden width="18" height="18" viewBox="0 0 18 18">
                <circle cx="9" cy="9" r="4" fill="#FFD166" stroke={OUT} strokeWidth="1.2" />
                {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
                  <line key={a} x1="9" y1="1.5" x2="9" y2="3.2" stroke={OUT} strokeWidth="1.2" strokeLinecap="round" transform={`rotate(${a} 9 9)`} />
                ))}
              </svg>
              Today: shipping
            </p>
          </header>

          <div className="mt-2">
            <RoomScene sel={sel} pick={setSel} still={still} />
          </div>

          <nav aria-label="In this room" className="mt-2 flex flex-wrap gap-2">
            {THINGS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setSel(t.id)}
                aria-pressed={sel === t.id}
                className="rounded-full border-2 px-3 py-1 text-[13px] font-bold transition-colors"
                style={{ borderColor: OUT, background: sel === t.id ? CORAL : "#fff", color: sel === t.id ? "#fff" : INK }}
              >
                {t.label}
              </button>
            ))}
          </nav>
        </section>

        {/* The panel */}
        <aside aria-live="polite" className="flex flex-col gap-4">
          <section className="rounded-[24px] border-2 bg-white p-5 ipad:p-6" style={{ borderColor: OUT }}>
            <p className="text-[13px] font-bold" style={{ color: SOFT }}>
              {thing.where}
            </p>

            {project && (
              <>
                <h2 className="mt-1 text-[30px] leading-tight font-extrabold">{project.name}</h2>
                <p className="text-[15px]" style={{ color: SOFT }}>
                  {project.tagline}
                </p>
                <a href={project.url} target="_blank" rel="noopener noreferrer" aria-label={`Open ${project.name} live`} className="mt-4 block overflow-hidden rounded-[14px] border-2" style={{ borderColor: OUT }}>
                  <div className="relative aspect-[16/10]">
                    <Image key={project.slug} src={project.image} alt={`${project.name}, the live product`} fill priority sizes="(min-width: 1024px) 34vw, 100vw" className="object-cover object-top" />
                  </div>
                </a>
                <p className="mt-4 flex items-baseline gap-3">
                  <span className="text-[44px] leading-none font-extrabold" style={{ color: CORAL }}>
                    {project.headline.value}
                  </span>
                  <span className="text-[15px] font-bold">{project.headline.label}</span>
                </p>
                <p className="mt-3 text-[15px] leading-relaxed">{project.summary}</p>
                <div className="mt-5 flex flex-wrap gap-2">
                  <a href={project.url} target="_blank" rel="noopener noreferrer" className="rounded-full px-4 py-2 text-[15px] font-extrabold text-white active:translate-y-px" style={{ background: CORAL }}>
                    Open it live
                  </a>
                  <a href={project.repo} target="_blank" rel="noopener noreferrer" className="rounded-full border-2 px-4 py-2 text-[15px] font-bold hover:bg-[#FBF3EC]" style={{ borderColor: OUT }}>
                    Source
                  </a>
                  <Link href={`/work/${project.slug}`} className="rounded-full border-2 px-4 py-2 text-[15px] font-bold hover:bg-[#FBF3EC]" style={{ borderColor: OUT }}>
                    Read the build
                  </Link>
                </div>
              </>
            )}

            {sel === "shelf" && (
              <>
                <h2 className="mt-1 text-[30px] leading-tight font-extrabold">On the shelf</h2>
                <ul className="mt-4 flex flex-col gap-3">
                  {site.recognition.map((r, k) => (
                    <li key={r.title} className="flex items-center gap-3 rounded-[14px] border-2 p-3" style={{ borderColor: OUT }}>
                      <span aria-hidden className="size-9 shrink-0 rounded-[10px] border-2" style={{ borderColor: OUT, background: ["#F6CF63", "#A2B8F7", "#F7B0C0"][k] }} />
                      <span>
                        <span className="block text-[16px] font-extrabold">{r.title}</span>
                        <span className="block text-[14px]" style={{ color: SOFT }}>
                          {r.detail}
                        </span>
                      </span>
                    </li>
                  ))}
                </ul>
              </>
            )}

            {sel === "guestbook" && (
              <>
                <h2 className="mt-1 text-[30px] leading-tight font-extrabold">Leave a note</h2>
                <p className="mt-2 text-[15px] leading-relaxed">
                  Hiring, or need something built? Write in the guest book and it lands in his inbox.
                </p>
                <a href={`mailto:${site.email}`} className="mt-5 inline-flex rounded-full px-5 py-2.5 text-[16px] font-extrabold text-white active:translate-y-px" style={{ background: CORAL }}>
                  Write to {site.email}
                </a>
              </>
            )}
          </section>

          <section className="rounded-[24px] border-2 bg-white p-5" style={{ borderColor: OUT }}>
            <h2 className="text-[16px] font-extrabold">Diary</h2>
            <ul className="mt-2 flex flex-col gap-1.5 text-[14px]">
              {site.recognition.map((r) => (
                <li key={r.title} className="flex gap-2">
                  <span aria-hidden className="mt-[7px] size-2 shrink-0 rounded-full" style={{ background: CORAL }} />
                  <span>
                    <span className="font-bold">{r.title}</span>, {r.detail.toLowerCase()}
                  </span>
                </li>
              ))}
              <li className="flex gap-2">
                <span aria-hidden className="mt-[7px] size-2 shrink-0 rounded-full" style={{ background: CORAL }} />
                <span>
                  <span className="font-bold">{site.publicRepos} public repos</span> on GitHub
                </span>
              </li>
            </ul>
          </section>
        </aside>
      </div>
    </div>
  );
}
