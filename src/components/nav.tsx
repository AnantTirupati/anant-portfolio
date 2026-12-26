"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { navItems, site } from "@/lib/site";
import { MotionToggle } from "@/components/personal/motion-toggle";

/**
 * Shared navigation. On the home page the centre pill tracks the section in view;
 * on sub-pages (`variant="page"`) the links point back to home anchors.
 * With three links, they stay visible on phones too (NN/g: 4 or fewer top-level
 * links should not be hidden behind a menu). The pause button is the site-wide
 * motion switch.
 */
export function Nav({ variant = "home" }: { variant?: "home" | "page" }) {
  const [active, setActive] = useState<string>("top");
  const [scrolled, setScrolled] = useState(false);
  const sentinel = useRef<HTMLDivElement>(null);

  // Solid background once the page leaves the very top.
  useEffect(() => {
    const el = sentinel.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setScrolled(!e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Active section tracking (home only).
  useEffect(() => {
    if (variant !== "home") return;
    const sections = navItems
      .map((n) => document.getElementById(n.id))
      .filter((el): el is HTMLElement => Boolean(el));
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(e.target.id);
        });
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    sections.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, [variant]);

  const href = (id: string) => (variant === "home" ? `#${id}` : `/#${id}`);

  return (
    <>
      <div ref={sentinel} className="pointer-events-none absolute top-0 h-4 w-full" aria-hidden />
      <header
        className={`fixed inset-x-0 top-0 z-40 transition-[background-color,border-color] duration-300 ${
          scrolled ? "border-b border-line bg-ink-0/75 backdrop-blur-xl" : "border-b border-transparent"
        }`}
      >
        <nav
          aria-label="Primary"
          className="mx-auto grid h-[68px] max-w-[1400px] grid-cols-[auto_1fr_auto] items-center gap-2 px-4 md:grid-cols-[1fr_auto_1fr] md:px-8"
        >
          <Link href="/" className="group flex items-center gap-2.5 justify-self-start" aria-label={`${site.name}, home`}>
            <span className="grid size-8 place-items-center rounded-[8px] bg-cobalt font-display text-[13px] font-semibold tracking-tight text-white transition-transform duration-300 group-hover:rotate-[-6deg]">
              AT
            </span>
            <span className="hidden font-display text-[15px] font-medium tracking-tight sm:inline">{site.name}</span>
          </Link>

          <ul className="flex items-center gap-0.5 justify-self-center rounded-full border border-line bg-ink-1/70 p-1 backdrop-blur md:gap-1">
            {navItems.map((n) => {
              const isActive = variant === "home" && active === n.id;
              return (
                <li key={n.id}>
                  <a
                    href={href(n.id)}
                    aria-current={isActive ? "true" : undefined}
                    className={`relative block rounded-full px-3 py-1.5 text-[13px] transition-colors duration-200 before:absolute before:-inset-y-1.5 before:inset-x-0 before:content-[''] md:px-4 ${
                      isActive ? "bg-ink-4 text-fg" : "text-fg-muted hover:text-fg"
                    }`}
                  >
                    {n.label}
                  </a>
                </li>
              );
            })}
          </ul>

          <div className="col-start-3 flex items-center gap-2 justify-self-end">
            <a href={href("contact")} className="btn btn-ghost hidden h-9 px-4 text-[13px] md:inline-flex">
              Get in touch
            </a>
            <MotionToggle />
          </div>
        </nav>

      </header>
    </>
  );
}
