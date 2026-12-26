"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";

import { site } from "@/lib/site";

/** Leaves when you scroll down, returns when you scroll up or tab into it. */
export function Head() {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    let last = scrollY;
    // Over the room the header inverts whatever is behind it. Over reading text it needs a ground of its own.
    const ground = () => {
      const lit = document.getElementById("contact")?.getBoundingClientRect().top ?? 1e9;
      const stage = document.querySelector(".dk-stage[data-live]");
      const g = lit < 60 ? "light" : stage && !stage.hasAttribute("data-reading") ? "" : scrollY > 40 ? "dark" : "";
      if (ref.current && ref.current.dataset.ground !== g) ref.current.dataset.ground = g;
    };
    const on = () => {
      const y = scrollY;
      ground();
      if (Math.abs(y - last) < 6) return;
      ref.current?.toggleAttribute("data-away", y > last && y > 80);
      last = y;
    };
    addEventListener("scroll", on, { passive: true });
    return () => removeEventListener("scroll", on);
  }, []);
  return (
    <header ref={ref} className="dk-head">
      <Link href="/">{site.name}</Link>
      <nav aria-label="Primary">
        <Link href="/work">Work</Link>
        <Link href="/#about">About</Link>
        <a href="#contact">Contact</a>
      </nav>
    </header>
  );
}
