"use client";

import Image from "next/image";
import Link from "next/link";
import { ViewTransition } from "react";
import { ArrowUpRight } from "@phosphor-icons/react";

import { fieldStyle } from "@/components/wall/palette";
import type { Project } from "@/lib/projects";

import { ArenaToy } from "./arena";
import { DeckToy } from "./deck";
import { PacketToy } from "./packet";
import { StreetToy } from "./street";

export type ToyProps = { head: React.ReactNode; foot?: React.ReactNode };

const TOYS: Record<string, React.ComponentType<ToyProps>> = {
  nutrisafe: PacketToy,
  roborumble: ArenaToy,
  "ai-ppt-maker": DeckToy,
  "leadgen-pro": StreetToy,
};

/** The curved lip a scene arrives with. It flattens as the scene fills the screen. */
export function Lip() {
  return (
    <svg className="st-lip" viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden>
      <path d="M0 10.2V10Q50-9.6 100 10v.2z" fill="currentColor" />
    </svg>
  );
}

export function Scene({ project: p }: { project: Project }) {
  const Toy = TOYS[p.slug];
  return (
    <section className="st-scene" data-scene={p.slug} style={fieldStyle(p.slug)} aria-labelledby={`${p.slug}-title`}>
      <Lip />
      <div className="st-inner">
        <Toy
          head={
            <header>
              <ViewTransition name={`title-${p.slug}`} share="morph" default="none">
                <h2 id={`${p.slug}-title`}>{p.name}</h2>
              </ViewTransition>
              <p>{p.tagline}</p>
            </header>
          }
          foot={
            <div className="st-links">
              <Link className="st-story" href={`/work/${p.slug}`} prefetch>
                <ViewTransition name={`shot-${p.slug}`} share="morph" default="none">
                  <span className="st-thumb">
                    <Image src={p.image} alt="" fill sizes="160px" />
                  </span>
                </ViewTransition>
                <span>How I built it</span>
              </Link>
              <a className="wl-btn" href={p.url} target="_blank" rel="noopener noreferrer">
                Open the real one <ArrowUpRight size={18} weight="bold" aria-hidden />
              </a>
            </div>
          }
        />
      </div>
    </section>
  );
}

/** The same toy on a project page, where the name is already the page title. */
export function TryIt({ slug }: { slug: string }) {
  const Toy = TOYS[slug];
  if (!Toy) return null;
  return (
    <section className="st-scene st-alone" data-scene={slug} style={fieldStyle(slug)} aria-labelledby="try-title">
      <div className="st-inner">
        <Toy
          head={
            <header>
              <h2 id="try-title">Try the idea</h2>
              <p>A small model with made-up data.</p>
            </header>
          }
        />
      </div>
    </section>
  );
}
