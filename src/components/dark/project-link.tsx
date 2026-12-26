"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

import { flyTo } from "./open-project";

/** A normal link that first moves the camera into the project's screen. */
export function ProjectLink({ slug, className, children }: { slug: string; className?: string; children: React.ReactNode }) {
  const router = useRouter();
  const href = `/work/${slug}`;
  return (
    <Link
      href={href}
      prefetch
      className={className}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        if (flyTo(slug, () => router.push(href))) e.preventDefault();
      }}
    >
      {children}
    </Link>
  );
}
