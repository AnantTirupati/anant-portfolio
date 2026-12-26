"use client";

import Link from "next/link";
import { useState } from "react";

import { toolGroups } from "@/lib/extras";
import { projects } from "@/lib/projects";

/** Point at a tool and the products that use it stay lit. Click or tap keeps it. */
export function Tools() {
  const [held, setHeld] = useState<string | null>(null);
  const [over, setOver] = useState<string | null>(null);
  const name = over ?? held;
  const used = toolGroups.flatMap((g) => g.tools).find((t) => t.name === name)?.in;
  const kept = toolGroups.flatMap((g) => g.tools).find((t) => t.name === held)?.in;
  return (
    <section id="tools" className="dk-tools" aria-labelledby="tools-title">
      <h2 id="tools-title">What I build with</h2>
      <p>Pick a tool to see which products run on it.</p>
      <div className="dk-switch">
        <dl onPointerLeave={() => setOver(null)}>
          {toolGroups.map((g) => (
            <div key={g.job}>
              <dt>{g.job}</dt>
              <dd>
                {g.tools.map((t) => (
                  <button
                    key={t.name}
                    type="button"
                    aria-pressed={held === t.name}
                    onPointerEnter={(e) => e.pointerType === "mouse" && setOver(t.name)}
                    onClick={() => {
                      setOver(null);
                      setHeld(held === t.name ? null : t.name);
                    }}
                  >
                    {t.name}
                  </button>
                ))}
              </dd>
            </div>
          ))}
        </dl>
        <ul>
          {projects.map((p) => (
            <li key={p.slug} data-off={(used && !used.includes(p.slug)) || undefined}>
              <Link href={`/work/${p.slug}`}>{p.name}</Link>
            </li>
          ))}
        </ul>
        <p className="dk-sr" aria-live="polite">
          {kept ? `${held} is used in ${projects.filter((p) => kept.includes(p.slug)).map((p) => p.name).join(", ")}` : ""}
        </p>
      </div>
    </section>
  );
}
