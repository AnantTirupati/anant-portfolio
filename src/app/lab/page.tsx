import Link from "next/link";

export const metadata = { title: "Directions" };

const DIRECTIONS = [
  { href: "/lab/release-notes", name: "A · Release notes", note: "Each product as a release printed on greenbar paper. Keys 1–4 jump." },
  { href: "/lab/lab-record", name: "B · Practical record", note: "A college lab notebook: index on the left, each experiment turns in on the right." },
  { href: "/lab/quote-grammar", name: "C · Quote grammar", note: "A stockroom of tagged products, orange zip tie on the one in hand." },
  { href: "/lab/one-bit", name: "D · One-bit desktop", note: "A small black-and-white computer: drag windows, open the Projects folder." },
  { href: "/", name: "Current home", note: "A dark room lit only by footage of the live products." },
  { href: "/lab/poster", name: "F · Swiss poster", note: "One poster sheet on a strict grid; the numbered index is the navigation. Keys 1–4." },
  { href: "/lab/departures", name: "G · Departures board", note: "Every product is a service on a split-flap board; pick one to see it on the platform." },
  { href: "/lab/sequencer", name: "H · Step sequencer", note: "Products as pattern banks; the 16-step row runs Plan, Build, Test, Ship." },
  { href: "/lab/room", name: "I · Room", note: "An isometric room furnished with his work; click anything in it." },
  { href: "/lab/orizuru", name: "J · Orizuru (previous home)", note: "One vermilion sheet folded into a crane; each product is a fold." },
  { href: "/lab/scenes", name: "K · Colour scenes", note: "Bright illustrated scenes, one toy per product." },
];

export default function LabIndex() {
  return (
    <main className="mx-auto max-w-[760px] px-6 py-20" style={{ fontFamily: "var(--font-hanken)" }}>
      <h1 className="text-[40px] leading-tight font-bold">Directions for the home page</h1>
      <p className="mt-3 max-w-[56ch] text-[17px] leading-relaxed opacity-75">
        Each one is a working page built from the same real projects. Open them, click around, then pick one.
      </p>
      <ul className="mt-10 divide-y divide-current/15 border-y border-current/15">
        {DIRECTIONS.map((d) => (
          <li key={d.href}>
            <Link href={d.href} className="group flex flex-col gap-1 py-5 hover:opacity-80">
              <span className="text-[22px] font-semibold underline-offset-4 group-hover:underline">{d.name}</span>
              <span className="text-[15px] opacity-70">{d.note}</span>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
