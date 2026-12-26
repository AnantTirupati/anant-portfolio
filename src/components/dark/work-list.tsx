"use client";

import Link from "next/link";
import { useState } from "react";

import { projects } from "@/lib/projects";

import { Film } from "./film";

/** Six names on the left; the one you touch plays, and lights the wall, on the right. */
export function WorkList() {
  const [on, setOn] = useState(0);
  return (
    <div className="dk-pair">
      <ul className="dk-list">
        {projects.map((p, i) => (
          <li key={p.slug} data-on={on === i || undefined}>
            <Link href={`/work/${p.slug}`} prefetch onPointerEnter={() => setOn(i)} onFocus={() => setOn(i)}>
              <Film slug={p.slug} alt="" eager={i === 0} />
              <h2>{p.name}</h2>
              <p>{p.tagline}</p>
            </Link>
          </li>
        ))}
      </ul>
      <div className="dk-side" aria-hidden>
        {projects.map((p, i) => (
          <span key={p.slug} className="dk-spill" data-on={on === i || undefined} style={{ backgroundImage: `url(/reel/glow/${p.slug}.webp)` }} />
        ))}
        {projects.map((p, i) => (
          <Film key={p.slug} slug={p.slug} alt="" on={on === i} eager={i === 0} />
        ))}
      </div>
    </div>
  );
}
