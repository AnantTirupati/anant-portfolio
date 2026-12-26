import { featuredProjects, type Project } from "@/lib/projects";

/**
 * The page's sequence: one sheet, six folds. The plan is the flat square, each
 * live product is the fold that came next, and the crane that stands at the
 * end is the open invitation. Each fold adds its own creases to the sheet.
 */

export const VERMILION = "#D83A2E";
export const VERMILION_DEEP = "#B02C21";
export const VERMILION_INK = "#C4321F"; // vermilion for small text on fold-white (5:1)
export const FOLD_WHITE = "#F7F4EF";
export const WASHI = "#EDE5D6";
export const SUMI = "#1A1A1A";
export const INK_FADE = "#69645D"; // secondary text, 4.9:1 on fold-white
export const GOLD = "#C9A227";

/** Crease lines in unit-square coordinates, x1 y1 x2 y2. */
type Line = [number, number, number, number];
export type CreaseKind = "valley" | "mountain";

const t = 0.5 * Math.tan(Math.PI / 8); // 22.5° kite creases meet the book folds here

export const CREASES: { kind: CreaseKind; lines: Line[] }[] = [
  // 01 the plan: both diagonals
  { kind: "valley", lines: [[0, 0, 1, 1], [1, 0, 0, 1]] },
  // 02 book folds
  { kind: "mountain", lines: [[0.5, 0, 0.5, 1], [0, 0.5, 1, 0.5]] },
  // 03 kite creases: each edge folded to the diagonal
  {
    kind: "valley",
    lines: [
      [0, 0, 0.5, t], [0, 0, t, 0.5],
      [1, 0, 0.5, t], [1, 0, 1 - t, 0.5],
      [1, 1, 0.5, 1 - t], [1, 1, 1 - t, 0.5],
      [0, 1, t, 0.5], [0, 1, 0.5, 1 - t],
    ],
  },
  // 04 the petal fold's diamond
  { kind: "mountain", lines: [[0.5, t, 1 - t, 0.5], [1 - t, 0.5, 0.5, 1 - t], [0.5, 1 - t, t, 0.5], [t, 0.5, 0.5, t]] },
  // 05 reverse folds for the neck and tail
  { kind: "valley", lines: [[0, 0.5, 0.5, t], [0, 0.5, 0.5, 1 - t], [1, 0.5, 0.5, t], [1, 0.5, 0.5, 1 - t]] },
  // 06 the crane stands: no new creases
  { kind: "valley", lines: [] },
];

export type Fold = {
  id: string;
  n: string;
  kanji: string;
  romaji: string;
  meaning: string;
  title: string;
  line: string;
  project?: Project;
  href: string;
};

const p = (slug: string) => featuredProjects.find((x) => x.slug === slug)!;

export const FOLDS: Fold[] = [
  {
    id: "plan",
    n: "01",
    kanji: "始",
    romaji: "Hajime",
    meaning: "the beginning",
    title: "The plan",
    line: "Who it is for, what it must do, how it holds up on launch day. Drawn flat before any code.",
    href: "#folds",
  },
  ...(
    [
      ["nutrisafe", "02", "折", "Oru", "to fold"],
      ["roborumble", "03", "畳", "Tatamu", "to fold up"],
      ["ai-ppt-maker", "04", "開", "Hiraku", "to open"],
      ["leadgen-pro", "05", "首上げ", "Kubiage", "raising the neck"],
    ] as const
  ).map(([slug, n, kanji, romaji, meaning]) => {
    const project = p(slug);
    return {
      id: slug,
      n,
      kanji,
      romaji,
      meaning,
      title: project.name,
      line: `${project.headline.value} ${project.headline.label}.`,
      project,
      href: `#fold-${slug}`,
    };
  }),
  {
    id: "crane",
    n: "06",
    kanji: "鶴",
    romaji: "Tsuru",
    meaning: "the crane",
    title: "The crane",
    line: "Four products standing on their own. The next sheet is open.",
    href: "#write",
  },
];
