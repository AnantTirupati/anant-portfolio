import { projects } from "./projects";

/** Footage of each live site, recorded from the public page. */
export const reel = projects.map((p) => ({ slug: p.slug, image: `/reel/${p.slug}.jpg`, video: `/reel/${p.slug}.mp4` }));
