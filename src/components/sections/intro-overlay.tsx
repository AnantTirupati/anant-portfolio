"use client";

import { useEffect, useRef, useState } from "react";
import { Player, type PlayerRef } from "@remotion/player";

import GalleryTunnel from "@/components/originkit/ui/gallery-tunnel";
import {
  INTRO_DURATION,
  INTRO_FPS,
  INTRO_HEIGHT,
  INTRO_IMPACT,
  INTRO_LIGHT,
  INTRO_THEME,
  INTRO_WARP_START,
  INTRO_WIDTH,
  IntroSignature,
} from "@/remotion/intro-signature";
import { introPhotos } from "@/lib/intro";
import { INTRO_DONE_EVENT } from "@/components/personal/reveal";
import { motionPaused } from "@/lib/motion-pref";

/**
 * Full-screen intro, played once per visit before the site opens.
 *
 * Origin Kit's Gallery Tunnel (unmodified, configured by props) flies behind,
 * the Remotion intro plays in front: a dot field implodes into the pen nib, the
 * name is written freehand, an ASCII decode into "Full-stack AI developer",
 * then a warp. The tunnel stays veiled until the dots land, then is revealed
 * at speed; its speed follows the clip's frames, and at the peak of the warp
 * it cuts straight to the site.
 *
 * Skipped on client-side returns to the home page, under reduced motion, and
 * with JS off (a <noscript> rule hides it). Skip button and Esc cut to the site.
 */

type Phase = "intro" | "done";

/** Module scope: survives client navigations, resets on a full page load. */
let playedThisLoad = false;

const TUNNEL_COLORS = INTRO_LIGHT
  ? ["#4D6BFF", "#93A6FF", "#C9D3FF", "#E4E9FF", "#2335B0", "#D6DEFF"]
  : ["#4D6BFF", "#2335B0", "#93A6FF", "#1A1E28", "#0F1638", "#3A52E0"];

/** Tunnel speed per moment: rush on reveal, cruise while writing, warp at the end. */
const SPEED = { rush: 420, cruise: 70, warp: 2600 };
const RUSH_UNTIL = INTRO_IMPACT + 12;

export function IntroOverlay() {
  const [phase, setPhase] = useState<Phase>("intro");
  const [mounted, setMounted] = useState(false);
  const [speed, setSpeed] = useState(SPEED.rush);
  const [revealed, setRevealed] = useState(false);
  const playerRef = useRef<PlayerRef>(null);

  // Decide on mount whether to play at all.
  useEffect(() => {
    const reduce = motionPaused(); // OS reduced motion or the site's motion toggle
    if (playedThisLoad || reduce) {
      setPhase("done");
      return;
    }
    // The flag is set when the intro ends (below), not here: StrictMode runs
    // this effect twice in dev and the second run would skip the intro.
    setMounted(true);
  }, []);

  // Lock scrolling while the intro covers the page; land at the top after.
  useEffect(() => {
    const html = document.documentElement;
    if (phase === "done") {
      playedThisLoad = true;
      html.style.overflow = "";
      // Tell the hand-drawn annotations they can start writing (see personal/reveal.ts).
      html.dataset.introDone = "1";
      window.dispatchEvent(new Event(INTRO_DONE_EVENT));
      return;
    }
    html.style.overflow = "hidden";
    window.scrollTo(0, 0);
    return () => {
      html.style.overflow = "";
    };
  }, [phase]);

  // End of clip → exit.
  useEffect(() => {
    if (!mounted) return;
    const player = playerRef.current;
    if (!player) return;
    const onEnded = () => setPhase("done");
    // Tunnel follows the clip: hidden until the dots land, then rush, cruise, warp.
    const onFrame = (e: { detail: { frame: number } }) => {
      const f = e.detail.frame;
      setRevealed(f >= INTRO_IMPACT);
      setSpeed(f < RUSH_UNTIL ? SPEED.rush : f < INTRO_WARP_START ? SPEED.cruise : SPEED.warp);
    };
    player.addEventListener("ended", onEnded);
    player.addEventListener("frameupdate", onFrame);
    return () => {
      player.removeEventListener("ended", onEnded);
      player.removeEventListener("frameupdate", onFrame);
    };
  }, [mounted]);

  // Safety net: if playback ever stalls, never leave the site covered.
  useEffect(() => {
    if (!mounted) return;
    const ms = (INTRO_DURATION / INTRO_FPS) * 1000 + 3000;
    const t = setTimeout(() => setPhase("done"), ms);
    return () => clearTimeout(t);
  }, [mounted]);

  // Esc skips.
  useEffect(() => {
    if (phase !== "intro") return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setPhase("done");
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase]);

  if (phase === "done") return null;

  return (
    <div
      id="intro-overlay"
      aria-label="Intro"
      className="fixed inset-0 z-[70] overflow-hidden"
      style={{ background: INTRO_THEME.stage }}
    >
      <noscript>
        <style>{`#intro-overlay{display:none!important}html{overflow:auto!important}`}</style>
      </noscript>

      {mounted && (
        <div className="absolute inset-0">
          <GalleryTunnel
            images={introPhotos}
            colors={TUNNEL_COLORS}
            background={INTRO_THEME.stage}
            lineColor={INTRO_LIGHT ? "#4D6BFF" : "#93A6FF"}
            lineOpacity={INTRO_LIGHT ? 22 : 26}
            grid={4}
            speed={speed}
            boost={100}
            fade={100}
            label={true}
            labelText="Hold to fly"
            labelFill="#4D6BFF"
            labelColor="#FFFFFF"
            labelFont={{ fontFamily: "var(--font-geist-sans), sans-serif", fontSize: 14, fontWeight: 500 }}
          />
        </div>
      )}

      {/* Veil: a clean stage for the dot field; lifts when the dots hit the nib */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 transition-opacity duration-[420ms] ease-out"
        style={{ background: INTRO_THEME.stage, opacity: revealed ? 0 : 1 }}
      />

      {/* Soften the centre so the writing reads over bright photo slabs */}
      <div
        aria-hidden
        className={
          INTRO_LIGHT
            ? "pointer-events-none absolute inset-0 bg-[radial-gradient(55%_50%_at_50%_50%,rgb(251_252_255/0.9)_0%,rgb(251_252_255/0.65)_50%,transparent_85%)]"
            : "pointer-events-none absolute inset-0 bg-[radial-gradient(55%_50%_at_50%_50%,rgb(7_8_11/0.88)_0%,rgb(7_8_11/0.6)_50%,transparent_85%)]"
        }
      />

      {mounted && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center" aria-hidden>
          <Player
            ref={playerRef}
            component={IntroSignature}
            durationInFrames={INTRO_DURATION}
            fps={INTRO_FPS}
            compositionWidth={INTRO_WIDTH}
            compositionHeight={INTRO_HEIGHT}
            autoPlay
            loop={false}
            controls={false}
            clickToPlay={false}
            doubleClickToFullscreen={false}
            spaceKeyToPlayOrPause={false}
            moveToBeginningWhenEnded={false}
            acknowledgeRemotionLicense
            // No audio in this clip. Muted, so Chrome's autoplay policy (audio
            // blocked until a click) can't stall playback on the first frames.
            initiallyMuted
            style={{
              width: `min(100vw, calc(100dvh * ${INTRO_WIDTH} / ${INTRO_HEIGHT}))`,
              aspectRatio: `${INTRO_WIDTH} / ${INTRO_HEIGHT}`,
              background: "transparent",
            }}
          />
        </div>
      )}

      <p className="sr-only">Anant Tirupati, full-stack AI developer.</p>

      <button
        type="button"
        onClick={() => setPhase("done")}
        className={
          INTRO_LIGHT
            ? "absolute right-6 bottom-6 z-10 rounded-full border border-[rgb(15_22_56/0.14)] bg-white/75 px-4 py-2 font-mono text-[12px] tracking-[0.12em] text-[#4a5270] uppercase backdrop-blur transition-colors hover:text-[#0f1638]"
            : "absolute right-6 bottom-6 z-10 rounded-full border border-line-strong bg-ink-0/70 px-4 py-2 font-mono text-[12px] tracking-[0.12em] text-fg-muted uppercase backdrop-blur transition-colors hover:text-fg"
        }
      >
        Skip intro
      </button>
    </div>
  );
}
