import Link from "next/link";
import { ViewTransition } from "react";

import { BigEmail } from "@/components/stage/closing";
import { Lip } from "@/components/stage/scene";
import { site } from "@/lib/site";

import "@/styles/wall.css";
import "@/styles/stage.css";

import { CopyEmail, MotionSwitch } from "./controls";
import { wallFonts } from "./fonts";

/** Shared frame for every page: header, the closing invitation, footer. */
export function Shell({ children, className = "", style }: { children: React.ReactNode; className?: string; style?: React.CSSProperties }) {
  return (
    <ViewTransition enter="page" exit="page" default="none">
    <div data-wall className={`${wallFonts} ${className}`} style={style}>
      <a href="#main" className="wl-skip">
        Skip to the work
      </a>
      <header className="wl-head">
        <Link href="/" className="wl-name">
          {site.name}
        </Link>
        <nav aria-label="Primary">
          <Link href="/work">Work</Link>
          <Link href="/#about">About</Link>
          <a href="#contact">Contact</a>
        </nav>
      </header>
      <main id="main">{children}</main>
      <section id="contact" className="wl-contact" aria-labelledby="contact-title">
        <Lip />
        <h2 id="contact-title">Hiring, or have a product in mind?</h2>
        <p>Tell me what you need built, or which role you’re filling. A rough idea is plenty to start with.</p>
        <BigEmail />
        <CopyEmail />
      </section>
      <footer className="wl-foot">
        <p>{site.name}</p>
        <nav aria-label="Elsewhere">
          {site.socials.map((s) => (
            <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer">
              {s.label}
            </a>
          ))}
        </nav>
        <MotionSwitch />
      </footer>
    </div>
    </ViewTransition>
  );
}
