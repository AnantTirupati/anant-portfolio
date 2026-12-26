/**
 * The "sketch" side of each Sketch → Ship chapter: how the product works, as a
 * hand-drawn flow. Every node and note is taken from the project's own summary
 * and build notes in projects.ts (which come from the repo READMEs); nothing is
 * added. Drawn by us from those notes, not scans of Anant's notebook: swap in
 * real sketches when he has them.
 *
 * Coordinates live in a 640 x 400 sheet (16:10, the stage's ratio). x/y is the
 * centre of a node.
 */

export type SketchNode = { id: string; label: string; x: number; y: number; accent?: boolean };
export type SketchNote = { text: string; x: number; y: number; rotate?: number };
export type Sketch = {
  title: string;
  nodes: SketchNode[];
  edges: [string, string][];
  notes: SketchNote[];
};

export const sketches: Record<string, Sketch> = {
  nutrisafe: {
    title: "how a scan becomes advice",
    nodes: [
      { id: "barcode", label: "barcode", x: 92, y: 112 },
      { id: "label", label: "label photo", x: 92, y: 212 },
      { id: "typed", label: "typed list", x: 92, y: 312 },
      { id: "ingredients", label: "ingredient list", x: 290, y: 212 },
      { id: "profile", label: "your profile", x: 470, y: 96 },
      { id: "engine", label: "risk engine", x: 470, y: 212, accent: true },
      { id: "verdict", label: "safe · caution · harmful", x: 470, y: 330 },
    ],
    edges: [
      ["barcode", "ingredients"],
      ["label", "ingredients"],
      ["typed", "ingredients"],
      ["ingredients", "engine"],
      ["profile", "engine"],
      ["engine", "verdict"],
    ],
    notes: [
      { text: "three ways in, one pipeline", x: 190, y: 372, rotate: -3 },
      { text: "Zod-checked before it renders", x: 300, y: 300, rotate: 4 },
    ],
  },
  roborumble: {
    title: "launch day, end to end",
    nodes: [
      { id: "crowd", label: "4,000+ people", x: 108, y: 120, accent: true },
      { id: "signup", label: "lean sign-up", x: 318, y: 120 },
      { id: "teams", label: "teams + events", x: 524, y: 120 },
      { id: "queue", label: "admin review queue", x: 420, y: 292 },
      { id: "approved", label: "approved", x: 168, y: 292 },
    ],
    edges: [
      ["crowd", "signup"],
      ["signup", "teams"],
      ["teams", "queue"],
      ["queue", "approved"],
    ],
    notes: [
      { text: "one fest, one crowd", x: 300, y: 56, rotate: -2 },
      { text: "a human verifies each payment", x: 360, y: 368, rotate: 3 },
    ],
  },
  "ai-ppt-maker": {
    title: "topic in, deck out",
    nodes: [
      { id: "topic", label: "a topic", x: 80, y: 206 },
      { id: "outline", label: "outline", x: 236, y: 206, accent: true },
      { id: "you", label: "you edit it", x: 236, y: 76 },
      { id: "slides", label: "slides + notes + charts", x: 430, y: 206 },
      { id: "images", label: "Pexels → ImageKit", x: 430, y: 330 },
      { id: "pptx", label: ".pptx", x: 588, y: 96 },
    ],
    edges: [
      ["topic", "outline"],
      ["you", "outline"],
      ["outline", "slides"],
      ["images", "slides"],
      ["slides", "pptx"],
    ],
    notes: [{ text: "outline first, slides second", x: 160, y: 318, rotate: -4 }],
  },
  "leadgen-pro": {
    title: "from a map pin to a deal",
    nodes: [
      { id: "places", label: "Google Places", x: 100, y: 116 },
      { id: "audit", label: "site audit", x: 300, y: 116 },
      { id: "score", label: "score 0–100", x: 500, y: 116, accent: true },
      { id: "outreach", label: "drafted outreach", x: 500, y: 290 },
      { id: "crm", label: "7-stage CRM", x: 260, y: 290 },
    ],
    edges: [
      ["places", "audit"],
      ["audit", "score"],
      ["score", "outreach"],
      ["outreach", "crm"],
    ],
    notes: [
      { text: "every score ships with its reasons", x: 330, y: 200, rotate: -3 },
      { text: "row-level security per account", x: 230, y: 368, rotate: 2 },
    ],
  },
};
