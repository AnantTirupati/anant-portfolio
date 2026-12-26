import { Plus } from "@phosphor-icons/react/dist/ssr";
import Link from "next/link";

import { CopyEmail, MotionSwitch } from "@/components/wall/controls";
import { questions } from "@/lib/extras";
import { projects } from "@/lib/projects";
import { site } from "@/lib/site";

import "@/styles/dark.css";

import { mona } from "./fonts";
import { Head } from "./head";

export function Shell({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div data-dark className={`${mona.variable} ${className}`}>
      <a href="#main" className="dk-skip">
        Skip to the work
      </a>
      <Head />
      <main id="main">{children}</main>
      <section id="contact" className="dk-contact" aria-labelledby="contact-title">
        <h2 id="contact-title">Tell me what goes here.</h2>
        <p>A product you want built, or a role you’re hiring for. A rough idea is plenty to start with.</p>
        <a className="dk-email" href={`mailto:${site.email}`}>
          {site.email}
        </a>
        <CopyEmail />
        <div className="dk-ask">
          <h3>Before you write</h3>
          <div>
            {questions.map((x) => (
              <details key={x.q} name="ask">
                <summary>
                  {x.q}
                  <Plus size={20} aria-hidden />
                </summary>
                <p>{x.a}</p>
              </details>
            ))}
          </div>
        </div>
        <footer>
          <nav aria-label="Products">
            <h3>Products</h3>
            {projects.map((p) => (
              <Link key={p.slug} href={`/work/${p.slug}`}>
                {p.name}
              </Link>
            ))}
          </nav>
          <nav aria-label="On this site">
            <h3>This site</h3>
            <Link href="/work">All work</Link>
            <Link href="/#about">About</Link>
            <Link href="/#path">Experience</Link>
            <Link href="/#smaller">Smaller builds</Link>
            <Link href="/#open-source">Open source</Link>
            <Link href="/#tools">Tools</Link>
          </nav>
          <nav aria-label="Elsewhere">
            <h3>Elsewhere</h3>
            {site.socials.map((s) => (
              <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer">
                {s.label}
              </a>
            ))}
          </nav>
          <MotionSwitch />
        </footer>
      </section>
    </div>
  );
}
