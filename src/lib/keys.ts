import { getProject } from "@/lib/projects";
import { site } from "@/lib/site";

/**
 * What each key on the Contact keyboard wall reveals. Press a cap (or type the
 * letter while the wall is focused) and a small card pops up; the page itself
 * never changes. Edit freely: letters not listed fall back to a hint.
 */
export type KeyEntry = { title: string; body: string; href?: string; cta?: string };

const project = (slug: string, letter: string): [string, KeyEntry] => {
  const p = getProject(slug);
  if (!p) throw new Error(`keys.ts: unknown project ${slug}`);
  return [letter, { title: p.name, body: p.tagline, href: `/work/${p.slug}`, cta: "Read the case study" }];
};

const social = (label: string) => site.socials.find((s) => s.label === label)!.href;

export const KEY_ENTRIES: Record<string, KeyEntry> = Object.fromEntries([
  ["A", { title: site.name, body: "Full-stack engineer building web products with LLMs inside." }],
  project("nutrisafe", "N"),
  project("roborumble", "R"),
  project("leadgen-pro", "L"),
  project("ai-ppt-maker", "P"),
  project("kaiketsutech", "K"),
  project("medbids", "M"),
  ["G", { title: "GitHub", body: `${site.publicRepos} public repositories.`, href: social("GitHub"), cta: "Open GitHub" }],
  ["I", { title: "Instagram", body: "Life outside the editor.", href: social("Instagram"), cta: "Open Instagram" }],
  ["E", { title: "Email", body: site.email, href: `mailto:${site.email}`, cta: "Write an email" }],
  ["T", { title: "TypeScript", body: "The language across the whole stack, front to back." }],
  ["S", { title: "Supabase", body: "Postgres, auth and storage when a product needs them fast." }],
  ["B", { title: "AWS Bedrock", body: "Hosted LLMs behind NutriSafe's ingredient analysis." }],
  ["X", { title: "Next.js", body: "The default framework for everything on this list." }],
]);

export const MAPPED_LETTERS = Object.keys(KEY_ENTRIES).join(" ");

/** Resolve a legend from the wall (a letter, a symbol or a word like "Enter"). */
export function entryForKey(label: string): KeyEntry & { key: string } {
  const key = label.length === 1 ? label.toUpperCase() : label;
  const hit = KEY_ENTRIES[key];
  if (hit) return { key, ...hit };
  if (key === "Enter") {
    return { key, title: "Enter", body: "Press the EMAIL key below to start a conversation." };
  }
  return { key, title: `${key} is a quiet key`, body: "Try A, N, R, L, P, G or E." };
}
