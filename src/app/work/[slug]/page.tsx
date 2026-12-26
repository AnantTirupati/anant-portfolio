import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { Film } from "@/components/dark/film";
import { Landing } from "@/components/dark/landing";
import { Shell } from "@/components/dark/shell";
import { depth } from "@/lib/extras";
import { getAdjacentProject, getProject, projects } from "@/lib/projects";

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/work/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) return {};
  return { title: project.name, description: project.summary };
}

export default function CaseStudyPage({ params }: PageProps<"/work/[slug]">) {
  return (
    <Suspense fallback={<div aria-busy style={{ minHeight: "100svh", background: "#0f0f0f" }} />}>
      <CaseStudy params={params} />
    </Suspense>
  );
}

async function CaseStudy({ params }: { params: PageProps<"/work/[slug]">["params"] }) {
  const { slug } = await params;
  const p = getProject(slug);
  if (!p) notFound();
  const next = getAdjacentProject(slug);
  const more = depth[slug];

  return (
    <Shell>
      <article>
        <Landing slug={p.slug} name={p.name}>
          <h1 data-line>{p.name}</h1>
          <p data-line>{p.summary}</p>
          <div data-line className="dk-go">
            <a className="dk-btn" href={p.url} target="_blank" rel="noopener noreferrer">
              Open the live site
            </a>
            <a className="dk-link" href={p.repo} target="_blank" rel="noopener noreferrer">
              Read the code
            </a>
          </div>
        </Landing>

        <dl className="dk-facts">
          <div>
            <dt>Result, as I measured it</dt>
            <dd>
              {p.headline.value} {p.headline.label}
            </dd>
          </div>
          <div>
            <dt>My part</dt>
            <dd>{p.role}</dd>
          </div>
          <div>
            <dt>Built with</dt>
            <dd>{p.stack.join(", ")}</dd>
          </div>
          <div>
            <dt>Public since</dt>
            <dd>{more.since}</dd>
          </div>
          {more.pages.length > 0 && (
            <div>
              <dt>Go straight to</dt>
              <dd>
                {more.pages.map((x) => (
                  <a key={x.href} href={x.href} target="_blank" rel="noopener noreferrer">
                    {x.label}
                  </a>
                ))}
              </dd>
            </div>
          )}
        </dl>

        <section className="dk-steps" aria-labelledby="steps-title">
          <h2 id="steps-title">How it works</h2>
          <ol>
            {more.steps.map((x) => (
              <li key={x.title}>
                <h3>{x.title}</h3>
                <p>{x.body}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="dk-told" aria-labelledby="build-title">
          <h2 id="build-title">How I built it</h2>
          <div>
            {p.build.map((b) => (
              <section key={b.title}>
                <h3>{b.title}</h3>
                <p>{b.body}</p>
              </section>
            ))}
          </div>
        </section>

        <section className="dk-told" aria-labelledby="does-title">
          <h2 id="does-title">What it does</h2>
          <ul>
            {p.highlights.map((h) => (
              <li key={h}>{h}</li>
            ))}
          </ul>
        </section>

        <section className="dk-told" aria-labelledby="code-title">
          <h2 id="code-title">Code worth opening</h2>
          <ul className="dk-rows">
            {more.code.map((x) => (
              <li key={x.href}>
                <a href={x.href} target="_blank" rel="noopener noreferrer">
                  <strong>{x.label}</strong>
                  <span>{x.note}</span>
                </a>
              </li>
            ))}
          </ul>
        </section>

        <Link href={`/work/${next.slug}`} prefetch className="dk-next">
          <span className="dk-words">
            <span>Next project</span>
            <strong>{next.name}</strong>
          </span>
          <span className="dk-frame">
            <span className="dk-spill" style={{ backgroundImage: `url(/reel/glow/${next.slug}.webp)` }} aria-hidden />
            <Film slug={next.slug} alt="" />
          </span>
        </Link>
      </article>
    </Shell>
  );
}
