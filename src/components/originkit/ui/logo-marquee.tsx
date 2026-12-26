/**
 * Origin Kit hero-19 "trusted-by" strip, re-cut as a stack strip.
 *
 * Mechanics kept from the original: the track holds two copies and translates
 * by exactly -50%, so the second copy lands where the first started and the
 * loop has no visible reset. Edges fade with a mask.
 * The brand-logo artwork is replaced by the tools Anant actually ships with.
 */
const STACK = [
  "Next.js",
  "React",
  "TypeScript",
  "Node.js",
  "MongoDB",
  "Supabase",
  "AWS Bedrock",
  "LangChain",
  "Tailwind",
  "Python",
];

const EDGE_MASK =
  "linear-gradient(to right, transparent 0, #000 10%, #000 90%, transparent 100%)";

export const LogoMarquee = () => (
  <div
    className="relative w-[340px] overflow-hidden ipad:w-[572px] desktop-sm:w-[640px]"
    style={{ maskImage: EDGE_MASK, WebkitMaskImage: EDGE_MASK }}
  >
    <p className="sr-only">Stack: {STACK.join(", ")}</p>
    <div aria-hidden className="flex w-max animate-logo-marquee items-center will-change-transform">
      {[0, 1].map((copy) => (
        <ul key={copy} className="flex shrink-0 items-center">
          {STACK.map((name) => (
            <li
              key={name}
              className="flex items-center gap-7 pr-7 font-mono text-[13px] tracking-[0.04em] whitespace-nowrap text-fg-muted desktop-sm:text-[14px]"
            >
              {name}
              <span className="block size-1 rounded-full bg-cobalt/70" />
            </li>
          ))}
        </ul>
      ))}
    </div>
  </div>
);
