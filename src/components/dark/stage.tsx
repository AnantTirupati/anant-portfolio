"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { useIntroDone } from "@/components/personal/reveal";
import { gsap, ScrollTrigger, SplitText, useGSAP } from "@/components/stage/gsap";
import { useMotionPaused } from "@/lib/motion-pref";
import { reel } from "@/lib/reel";

import { setEnter } from "./open-project";
import type { Room } from "./room";

/**
 * Drives the room from the page. Each [data-stop] section owns one camera stop;
 * scroll between sections moves the camera, scroll inside one holds it.
 */
export function Stage({ children }: { children: React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const room = useRef<Room | null>(null);
  const [live, setLive] = useState(false);
  const [failed, setFailed] = useState(false);
  const still = useMotionPaused();
  const introDone = useIntroDone();
  const introRef = useRef(introDone);
  const router = useRouter();

  useEffect(() => {
    if (still || failed) return;
    let off = false;
    let clean = () => {};
    (async () => {
      const [{ Room }] = await Promise.all([import("./room"), document.fonts?.ready]);
      const el = root.current;
      const cv = canvas.current;
      if (off || !el || !cv) return;
      const family = getComputedStyle(el).fontFamily;
      await document.fonts?.load(`600 200px ${family.split(",")[0]}`).catch(() => {});
      let r: Room;
      try {
        r = new Room(cv, reel, family);
      } catch {
        setFailed(true); // No usable GPU: the page stays a plain, complete list of projects.
        return;
      }
      if (off) return r.dispose();
      room.current = r;
      r.onLost = () => {
        clean();
        setFailed(true);
      };
      setLive(true);

      const stops = [...el.querySelectorAll<HTMLElement>("[data-stop]")];
      const more = el.querySelector<HTMLElement>(".dk-more");
      let rest = 0;
      let rested = false;
      const place = (now = false) => {
        const vh = innerHeight;
        const y = scrollY;
        const marks: [number, number][] = [];
        stops.forEach((s) => {
          const top = s.getBoundingClientRect().top + y;
          const [from, to] = s.dataset.stop!.split(",").map(Number);
          marks.push([top, from], [Math.max(top, top + s.offsetHeight - vh), to]);
        });
        let at = marks[0][1];
        for (let i = 0; i < marks.length - 1; i++) {
          const [y0, a0] = marks[i];
          const [y1, a1] = marks[i + 1];
          if (y >= y1) at = a1;
          else if (y >= y0) {
            const k = (y - y0) / (y1 - y0 || 1);
            // Ease between stops so each arrival settles.
            at = a0 + (a1 - a0) * (a1 - a0 > 0.5 ? k * k * (3 - 2 * k) : k);
            break;
          }
        }
        r.go(at, now);
        const box = el.getBoundingClientRect();
        const part = more?.getBoundingClientRect();
        el.toggleAttribute("data-reading", !!part && part.top < vh * 0.7 && part.bottom > vh * 0.3);
        // While the reading part fills the window the room is dark: rest once it has settled.
        const covered = !!part && part.top <= 0 && part.bottom >= vh;
        if (!covered) {
          rested = false;
          clearTimeout(rest);
          rest = 0;
        }
        if (introRef.current && box.bottom > -40 && !document.hidden && !rested) r.start();
        else r.stop();
        if (covered && !rested && !rest) {
          rest = window.setTimeout(() => {
            rest = 0;
            rested = Math.abs(r.at - 7) < 0.02;
            place();
          }, 1500);
        }
      };
      const scroll = () => place();
      let w = innerWidth;
      let h = innerHeight;
      const size = () => {
        // Phone address bars change the height a little; ignore that.
        if (innerWidth !== w || Math.abs(innerHeight - h) > 120) {
          w = innerWidth;
          h = innerHeight;
          r.resize();
        }
        place();
      };
      const xy = (e: PointerEvent): [number, number] => [(e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2];
      const move = (e: PointerEvent) => {
        if (e.pointerType === "touch") return;
        r.point(...xy(e));
        const free = !(e.target as HTMLElement).closest("a,button");
        r.hover = free ? r.hit(...xy(e)) : -1;
        el.style.cursor = r.hover >= 0 ? "pointer" : "";
      };
      const click = (e: MouseEvent) => {
        if ((e.target as HTMLElement).closest("a,button") || getSelection()?.toString()) return;
        const i = r.hit((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2);
        if (i >= 0) r.enter(i, () => router.push(`/work/${reel[i].slug}`));
      };
      setEnter((slug, done) => {
        const i = reel.findIndex((x) => x.slug === slug);
        if (i < 0 || Math.abs(r.at - 1 - i) > 0.6) return false;
        el.dataset.entering = "";
        r.enter(i, done);
        return true;
      });
      addEventListener("scroll", scroll, { passive: true });
      addEventListener("resize", size);
      addEventListener("pointermove", move, { passive: true });
      el.addEventListener("click", click);
      document.addEventListener("visibilitychange", scroll);
      place(true);
      kick.current = scroll;
      clean = () => {
        clearTimeout(rest);
        el.removeAttribute("data-reading");
        removeEventListener("scroll", scroll);
        removeEventListener("resize", size);
        removeEventListener("pointermove", move);
        el.removeEventListener("click", click);
        document.removeEventListener("visibilitychange", scroll);
        delete el.dataset.entering;
        el.style.cursor = "";
        setEnter(null);
        r.dispose();
        room.current = null;
        setLive(false);
      };
    })();
    return () => {
      off = true;
      clean();
    };
  }, [still, failed, router]);

  const kick = useRef<(() => void) | null>(null);
  useEffect(() => {
    introRef.current = introDone;
    if (introDone) kick.current?.();
  }, [introDone, live]);

  // Words: each caption's lines rise as its screen lights, and sink as it leaves.
  useGSAP(
    () => {
      if (!live) return;
      ScrollTrigger.refresh();
      gsap.utils.toArray<HTMLElement>("[data-cap]").forEach((cap) => {
        const big = cap.querySelector("[data-big]");
        const rest = cap.querySelectorAll("[data-line]");
        const split = big ? SplitText.create(big, { type: "words,chars", mask: "chars", aria: "auto" }) : null;
        const scrim = cap.querySelector("[data-scrim]");
        const tl = gsap.timeline({ paused: true });
        if (scrim) tl.from(scrim, { autoAlpha: 0, duration: 0.6, ease: "none" }, 0);
        if (split) tl.from(split.chars, { yPercent: 105, duration: 0.9, ease: "glide", stagger: { amount: 0.22 } }, 0);
        if (rest.length) tl.from(rest, { y: 22, opacity: 0, duration: 0.7, ease: "glide", stagger: 0.07 }, 0.18);
        const mark = cap.closest<HTMLElement>("[data-stop]")!;
        ScrollTrigger.create({
          trigger: mark,
          start: "top 34%",
          end: cap.dataset.until ?? "bottom 88%",
          toggleClass: { targets: cap, className: "is-on" },
          onEnter: () => tl.timeScale(1).play(),
          onEnterBack: () => tl.timeScale(1).play(),
          onLeave: () => tl.timeScale(2.2).reverse(),
          onLeaveBack: () => tl.timeScale(2.2).reverse(),
        });
      });
      const ticks = root.current?.querySelectorAll<HTMLElement>("[data-tick]") ?? [];
      ticks.forEach((t) => {
        ScrollTrigger.create({ trigger: `#${t.dataset.tick}`, start: "top 50%", end: "bottom 50%", onToggle: (e) => t.toggleAttribute("data-on", e.isActive) });
      });
      const ink = root.current?.querySelector("[data-ink]");
      if (ink) {
        const s = SplitText.create(ink, { type: "words", aria: "auto" });
        gsap.fromTo(s.words, { opacity: 0.38 }, { opacity: 1, stagger: 0.1, ease: "none", scrollTrigger: { trigger: ink, start: "top 78%", end: "bottom 74%", scrub: 0.4 } });
      }
    },
    { scope: root, dependencies: [live], revertOnUpdate: true },
  );

  // Tabbing to a link in another part of the room takes you there.
  const focus = (e: React.FocusEvent) => {
    if (!live || !(e.target as HTMLElement).matches(":focus-visible")) return;
    const s = (e.target as HTMLElement).closest<HTMLElement>("[data-stop]");
    if (!s) return;
    if (s.hasAttribute("data-long")) return e.target.scrollIntoView({ block: "center", behavior: "instant" });
    const top = s.getBoundingClientRect().top;
    if (Math.abs(top) > innerHeight * 0.3 && !(top < 0 && s.getBoundingClientRect().bottom > innerHeight * 0.8)) scrollTo({ top: scrollY + top + 4, behavior: "instant" });
  };

  return (
    <div ref={root} className="dk-stage" data-live={live || undefined} onFocus={focus}>
      {!still && !failed && <canvas ref={canvas} className="dk-canvas" aria-hidden />}
      {children}
    </div>
  );
}
