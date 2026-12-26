"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";

import { useMotionPaused } from "@/lib/motion-pref";

/** Product footage over its still. Plays only while visible, and not at all with motion off. */
export function Film({ slug, alt, eager, on, sizes = "100vw" }: { slug: string; alt: string; eager?: boolean; on?: boolean; sizes?: string }) {
  const still = useMotionPaused();
  const ref = useRef<HTMLVideoElement>(null);
  const play = on ?? true;
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (!play) return v.pause();
    // Mostly in view, so two never play together: Chrome then drops the whole page to the clips' 30fps.
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.intersectionRatio >= 0.6) v.play().catch(() => {});
        else v.pause();
      },
      { threshold: [0, 0.6] },
    );
    io.observe(v);
    return () => io.disconnect();
  }, [play, still]);
  return (
    <span className="dk-film" data-on={on || undefined}>
      <Image src={`/reel/${slug}.jpg`} alt={alt} fill loading={eager ? "eager" : "lazy"} sizes={sizes} />
      {!still && <video ref={ref} src={`/reel/${slug}.mp4`} muted loop playsInline preload="none" aria-hidden tabIndex={-1} />}
    </span>
  );
}
