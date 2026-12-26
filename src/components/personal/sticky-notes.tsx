"use client";

import { useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";

import { site } from "@/lib/site";
import { useDrawGate } from "./reveal";
import { DrawnArrow, Scribble } from "./scribble";

/**
 * The hero's track record as sticky notes, pinned where Origin Kit hero-19 puts
 * its recommendation card. Each note is taped on, slightly crooked, and can be
 * dragged around the hero; the one you grab comes to the front.
 * Desktop only, like the card it replaces.
 */

const PAPER = [
  { bg: "#E4E9FF", fold: "#C9D3FF" },
  { bg: "#F4F6FF", fold: "#DDE3FF" },
  { bg: "#C9D3FF", fold: "#AEBBFF" },
];
const TILT = [-6, 4, -2];
/** Fanned resting positions inside the 500x300 pad (notes barely overlap). */
const SPOTS = [
  { left: 0, top: 84 },
  { left: 166, top: 22 },
  { left: 330, top: 104 },
];

const DEFAULT_PLACEMENT =
  "pointer-events-none hidden desktop-sm:absolute desktop-sm:right-[64px] desktop-sm:bottom-[64px] desktop-sm:z-30 desktop-sm:block desktop-sm:h-[300px] desktop-sm:w-[510px]";

export function StickyNotes({ className = DEFAULT_PLACEMENT }: { className?: string }) {
  const padRef = useRef<HTMLDivElement>(null);
  const { play, instant } = useDrawGate(padRef);
  const reduce = useReducedMotion();
  const [order, setOrder] = useState([0, 1, 2]);
  const toFront = (i: number) => setOrder((o) => [...o.filter((x) => x !== i), i]);

  return (
    <div
      ref={padRef}
      aria-label="Track record"
      role="list"
      className={className}
    >
      <div aria-hidden className="pointer-events-none absolute -top-[62px] left-[130px] flex items-end gap-1">
        <Scribble rotate={-8} delay={1.1} className="text-[26px]">
          proud of these
        </Scribble>
        <DrawnArrow variant="swoop" flip rotate={-20} delay={1.6} className="relative top-[38px] -left-[8px] h-[54px] w-[70px]" />
      </div>

      {site.recognition.map((item, i) => {
        const paper = PAPER[i % PAPER.length];
        return (
          <motion.div
            key={item.title}
            role="listitem"
            drag={!reduce}
            dragMomentum={false}
            dragElastic={0.12}
            dragConstraints={{ top: -420, left: -900, right: 60, bottom: 40 }}
            onPointerDown={() => toFront(i)}
            whileDrag={{ scale: 1.06, rotate: 0, boxShadow: "0 28px 50px -18px rgb(3 6 20 / 0.9)" }}
            whileHover={reduce ? undefined : { rotate: TILT[i] * 0.4, y: -4 }}
            initial={false}
            animate={
              play
                ? { opacity: 1, y: 0, rotate: TILT[i], scale: 1 }
                : { opacity: 0, y: 30, rotate: TILT[i] * 2.5, scale: 0.9 }
            }
            transition={
              instant
                ? { duration: 0 }
                : { type: "spring", stiffness: 260, damping: 20, delay: 0.25 + i * 0.16 }
            }
            className="pointer-events-auto absolute w-[178px] cursor-grab touch-none p-4 pt-5 text-[#0F1638] select-none active:cursor-grabbing"
            style={{
              ...SPOTS[i],
              zIndex: order.indexOf(i) + 1,
              background: `linear-gradient(180deg, ${paper.bg} 0%, ${paper.bg} 82%, ${paper.fold} 100%)`,
              borderRadius: "3px 3px 18px 3px",
              boxShadow: "0 1px 0 rgb(255 255 255 / 0.6) inset, 0 18px 30px -16px rgb(3 6 20 / 0.85)",
            }}
          >
            {/* Tape */}
            <span
              aria-hidden
              className="absolute -top-[10px] left-1/2 h-[20px] w-[62px] -translate-x-1/2 rotate-[-3deg] rounded-[2px] bg-[rgb(255_255_255/0.42)] shadow-[0_1px_2px_rgb(3_6_20/0.15)] backdrop-blur-[2px]"
            />
            <p className="font-display text-[15px] leading-[1.15] font-semibold tracking-[-0.01em]">{item.title}</p>
            <p className="mt-1 text-[12px] leading-[1.35] text-[#3A4366]">{item.detail}</p>
            <p className="mt-3 font-script text-[18px] leading-none whitespace-nowrap text-cobalt-lo">{item.note}</p>
          </motion.div>
        );
      })}
    </div>
  );
}
