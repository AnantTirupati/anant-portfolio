"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowUpRight } from "@phosphor-icons/react";

import KeycapButton from "@/components/originkit/ui/keycap-button";
import KeycapWall from "@/components/originkit/ui/keycap-wall";
import { faqs } from "@/lib/faq";
import { entryForKey, type KeyEntry } from "@/lib/keys";
import { DrawnArrow, DrawnMark, Scribble } from "@/components/personal/scribble";
import { site } from "@/lib/site";

/**
 * Origin Kit faq-01 (SectionFaq), transformed into the Contact section.
 * The keycap wall, the isometric keycap button and the keycap-toggle accordion
 * are the original components and behaviour; the content is how to reach
 * Anant plus the questions people ask before they do.
 */

const MONO_FALLBACK = "ui-monospace, monospace";

/** The canvas wall cannot read CSS variables, so resolve next/font's family. */
function useResolvedMono() {
  const [family, setFamily] = useState(MONO_FALLBACK);
  useEffect(() => {
    const v = getComputedStyle(document.documentElement).getPropertyValue("--font-geist-mono").trim();
    if (v) setFamily(`${v}, ${MONO_FALLBACK}`);
  }, []);
  return family;
}

type Popup = KeyEntry & { key: string; id: number; x: number; y: number };

const POPUP_W = 248;
const POPUP_MS = 3400;

/**
 * Portfolio: pressing a cap on the keyboard wall (or typing a letter while the
 * wall has focus) pops a small card for that letter. It never changes the page;
 * the optional link only navigates if the visitor clicks it.
 */
function useKeyPopup(figureRef: React.RefObject<HTMLElement | null>) {
  const [popup, setPopup] = useState<Popup | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const seq = useRef(0);

  const show = useCallback(
    (label: string, at?: { x: number; y: number }) => {
      const fig = figureRef.current;
      const w = fig?.clientWidth ?? 400;
      const h = fig?.clientHeight ?? 300;
      const x = at?.x ?? w / 2;
      const y = at?.y ?? h / 2;
      seq.current += 1;
      setPopup({ ...entryForKey(label), id: seq.current, x, y });
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setPopup(null), POPUP_MS);
    },
    [figureRef],
  );

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  return { popup, show, hide: () => setPopup(null) };
}

const linkedin = site.socials.find((s) => s.label === "LinkedIn")!;
const github = site.socials.find((s) => s.label === "GitHub")!;

export function SectionContact() {
  const mono = useResolvedMono();
  const figureRef = useRef<HTMLElement>(null);
  const { popup, show, hide } = useKeyPopup(figureRef);
  const reduceMotion = useReducedMotion();

  const onWallKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") return hide();
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (/^[a-z0-9]$/i.test(e.key) || e.key === "Enter") {
      e.preventDefault();
      show(e.key);
    }
  };

  // Keep the card inside the wall and above the pressed cap (below it near the top edge).
  const figW = figureRef.current?.clientWidth ?? 400;
  const left = popup ? Math.min(Math.max(popup.x - POPUP_W / 2, 10), figW - POPUP_W - 10) : 0;
  const below = popup ? popup.y < 150 : false;
  // Contact first and open; the rest of the questions follow.
  const rest = faqs.filter((f) => f.id !== "contact");

  return (
    <div className="faq-01" id="contact">
      <section className="faq" aria-labelledby="contact-title">
        <div className="side">
          <p className="eyebrow">
            04 / Contact
          </p>
          <h2 id="contact-title">
            Tell me what you&rsquo;re <DrawnMark delay={0.4}>building</DrawnMark>.
          </h2>
          <p>
            Projects, roles, collabs, or just a question about something I made. Email is the
            fastest way to reach me; the answers on the right cover what people usually ask.
          </p>
          {/* Portfolio: handwritten nudge toward the keyboard wall (outside it: the wall clips) */}
          <div aria-hidden className="relative z-10 -mb-3 h-0">
            <span className="pointer-events-none absolute right-[4%] bottom-[16px] flex items-end gap-1">
              <Scribble rotate={-5} delay={0.3} className="text-[24px]">
                psst, press A
              </Scribble>
              <DrawnArrow variant="swoop" flip rotate={-24} delay={0.8} className="relative top-[26px] h-[40px] w-[52px]" />
            </span>
          </div>
          <figure
            ref={figureRef}
            className="set"
            style={{ margin: 0 }}
            tabIndex={0}
            onKeyDown={onWallKeyDown}
            aria-label="Keyboard wall. Press a cap, or type a letter, to reveal something about Anant."
          >
            <div id="wall" aria-label="A drifting wall of keyboard keys. Click a key to press it.">
              <KeycapWall
                background="#0C0E13"
                baseColor="#1A1E28"
                accentColor="#4D6BFF"
                lightKeys={22}
                font={{ fontFamily: mono, fontWeight: 500, fontSize: 22 }}
                size={48}
                gap={6}
                rounded={18}
                speed={22}
                hover={60}
                keys={{ tall: 4, texture: 100, presses: 30 }}
                onKeyPress={(key, at) => show(key.label, at)}
                style={{ width: "100%", height: "100%", minWidth: 0, minHeight: 0 }}
              />
            </div>
            <AnimatePresence>
              {popup && (
                <motion.div
                  key={popup.id}
                  role="status"
                  className="key-pop-anchor"
                  style={{
                    left,
                    top: below ? popup.y + 56 : popup.y - 10,
                    width: POPUP_W,
                    transform: below ? "none" : "translateY(-100%)",
                  }}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0, transition: { duration: 0.15 } }}
                >
                  <motion.div
                    className="key-pop"
                    style={{ transformOrigin: below ? "50% 0%" : "50% 100%" }}
                    initial={reduceMotion ? false : { scale: 0.9, y: below ? -6 : 6 }}
                    animate={{ scale: 1, y: 0 }}
                    transition={{ type: "spring", stiffness: 520, damping: 34, mass: 0.6 }}
                  >
                    <div className="key-pop-head">
                      <kbd>{popup.key}</kbd>
                      <b>{popup.title}</b>
                    </div>
                    <p>{popup.body}</p>
                    {popup.href && (
                      <a
                        href={popup.href}
                        {...(popup.href.startsWith("http")
                          ? { target: "_blank", rel: "noopener noreferrer" }
                          : {})}
                      >
                        {popup.cta ?? "Open"}
                        <ArrowUpRight size={13} />
                      </a>
                    )}
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
            <figcaption>Press a key. Try A or N</figcaption>
          </figure>
          <div className="ask">
            <div id="askKey">
              <KeycapButton
                label="EMAIL"
                font={{
                  fontFamily: "var(--font-geist-mono), monospace",
                  fontWeight: 500,
                  fontSize: "17px",
                  letterSpacing: "0.08em",
                }}
                colors={{ fill: "#1A1E28", textColor: "#93A6FF", hoverTextColor: "#FFFFFF" }}
                prism={{ color: "#4D6BFF", float: 8, intensity: 90, thickness: 14, hoverFloat: 6 }}
                padding="16px 30px 16px 30px"
                rounded={30}
                camera={{ tilt: 45, rotate: -35 }}
                link={`mailto:${site.email}`}
                newTab={false}
                style={{ minWidth: 0, minHeight: 0 }}
              />
            </div>
            <p>
              <b>Write to me directly</b>
              <a href={`mailto:${site.email}`}>{site.email}</a>
            </p>
          </div>
        </div>
        <div className="list">
          <details name="contact" open>
            <summary>
              How can I get in touch?
              <span className="cap" aria-hidden="true" />
            </summary>
            <div className="answer">
              <p>
                Email <a href={`mailto:${site.email}`}>{site.email}</a> with a short brief: the
                problem, the timeline and anything already built. For something quicker, message
                me on{" "}
                <a href={linkedin.href} target="_blank" rel="noopener noreferrer">
                  LinkedIn
                </a>
                , or look through the code on{" "}
                <a href={github.href} target="_blank" rel="noopener noreferrer">
                  GitHub
                </a>{" "}
                first.
              </p>
            </div>
          </details>
          {rest.map((item) => (
            <details name="contact" key={item.id}>
              <summary>
                {item.question}
                <span className="cap" aria-hidden="true" />
              </summary>
              <div className="answer">
                <p>{item.answer}</p>
              </div>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
