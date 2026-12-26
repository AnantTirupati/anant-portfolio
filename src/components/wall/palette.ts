/**
 * One field colour per product, taken from that product's own interface
 * (KaiketsuTech is the pale light of its doorway). `on` is the text colour that
 * clears AA on the field.
 */
const INK = "#12162B";

export type Field = { bg: string; on: string };

const FIELDS: Record<string, Field> = {
  nutrisafe: { bg: "#0C6344", on: "#FFFFFF" },
  roborumble: { bg: "#2CCBEA", on: INK },
  "ai-ppt-maker": { bg: "#FF9EDB", on: INK },
  "leadgen-pro": { bg: "#FFD541", on: INK },
  kaiketsutech: { bg: "#CDD3EA", on: INK },
  medbids: { bg: "#FF8A4F", on: INK },
};

export const fieldFor = (slug: string): Field => FIELDS[slug] ?? { bg: "#CDD3EA", on: INK };

export const fieldStyle = (slug: string) => {
  const f = fieldFor(slug);
  return { "--field": f.bg, "--on": f.on } as React.CSSProperties;
};
