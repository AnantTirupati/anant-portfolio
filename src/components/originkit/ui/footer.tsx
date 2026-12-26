import { GithubLogo, InstagramLogo, LinkedinLogo } from "@phosphor-icons/react/dist/ssr";

import Tetris from "@/components/originkit/ui/tetris";
import { DrawnArrow, Scribble } from "@/components/personal/scribble";
import { Signature } from "@/components/personal/signature";
import { featuredProjects } from "@/lib/projects";
import { site } from "@/lib/site";

/**
 * Origin Kit footer-02 card, adapted. Layout (brand column with sliding-up
 * socials, link columns, self-playing Tetris board along the base) is the
 * original's; surfaces are Cobalt Signal and the links are real.
 */
const LINK_COLUMNS = [
  {
    title: "Site",
    links: [
      { label: "Home", href: "/#top" },
      { label: "Work", href: "/#builds" },
      { label: "Contact", href: "/#contact" },
      { label: "All projects", href: "/work" },
    ],
  },
  {
    title: "Projects",
    links: featuredProjects.map((p) => ({ label: p.name, href: `/work/${p.slug}` })),
  },
  {
    title: "Elsewhere",
    links: [
      { label: "GitHub", href: site.socials[0].href },
      { label: "LinkedIn", href: site.socials[1].href },
      { label: "Email", href: `mailto:${site.email}` },
    ],
  },
];

const SOCIAL_ICONS = { GitHub: GithubLogo, LinkedIn: LinkedinLogo, Instagram: InstagramLogo } as const;

const SOCIAL_SHADOW =
  "inset 0 1px 0 rgb(255 255 255 / 0.06), 0px 6px 2px rgba(3,6,20,0.05), 0px 3px 1.5px rgba(3,6,20,0.09), 0px 1px 1px rgba(3,6,20,0.1)";

export function Footer() {
  return (
    <footer
      aria-label="Site footer"
      className="relative isolate mx-auto w-full overflow-hidden rounded-panel border border-line bg-ink-1"
    >
      <div className="relative z-10 flex flex-col gap-8 px-5 pt-10 pb-[300px] ipad:gap-12 ipad:px-12 ipad:pt-12 ipad:pb-[320px] desktop-sm:flex-row desktop-sm:items-stretch desktop-sm:justify-between desktop-sm:gap-0 desktop-sm:px-14 desktop-sm:pt-[72px] desktop-sm:pb-[300px]">
        {/* Brand */}
        <div className="flex w-full flex-col gap-6 ipad:gap-8 desktop-sm:w-[260px] desktop-sm:shrink-0 desktop-sm:justify-between desktop-sm:gap-0">
          <div className="flex flex-col gap-2 ipad:gap-4">
            <Signature className="-ml-1 h-[48px] w-auto self-start" />
            <p className="max-w-[260px] text-[14px] leading-[1.5] text-fg-muted">
              Full-stack developer building web products with LLMs inside. Made by hand, one commit
              at a time.
            </p>
          </div>

          <div className="flex flex-col gap-5">
            <ul className="flex items-center gap-4" aria-label="Social links">
              {site.socials.map((social, index) => {
                const Icon = SOCIAL_ICONS[social.label as keyof typeof SOCIAL_ICONS];
                return (
                  <li
                    key={social.label}
                    className="animate-social-slide-up will-change-transform"
                    style={{ animationDelay: `${index * 120}ms` }}
                  >
                    <a
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={social.label}
                      className="relative inline-flex size-10 touch-manipulation items-center justify-center rounded-full border border-line bg-ink-3 text-fg transition-colors duration-200 before:absolute before:inset-[-6px] before:content-[''] [-webkit-tap-highlight-color:transparent] [@media(hover:hover)_and_(pointer:fine)]:hover:border-cobalt/50 [@media(hover:hover)_and_(pointer:fine)]:hover:text-cobalt-hi"
                      style={{ boxShadow: SOCIAL_SHADOW }}
                    >
                      <Icon size={19} />
                    </a>
                  </li>
                );
              })}
            </ul>
            <p className="font-mono text-[11px] tracking-[0.06em] text-fg-dim">
              © {site.name}
            </p>
          </div>
        </div>

        {/* Link columns */}
        <nav
          aria-label="Footer"
          className="grid w-full grid-cols-2 gap-8 ipad:grid-cols-3 desktop-sm:flex desktop-sm:w-[600px] desktop-sm:shrink-0 desktop-sm:gap-14"
        >
          {LINK_COLUMNS.map((column) => (
            <div key={column.title} className="flex min-w-0 flex-col gap-4 desktop-sm:flex-1">
              <p className="font-display text-[17px] font-medium text-fg">{column.title}</p>
              <ul className="flex flex-col gap-4">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      {...(link.href.startsWith("http")
                        ? { target: "_blank", rel: "noopener noreferrer" }
                        : {})}
                      className="relative inline-flex items-center text-[15px] leading-normal text-fg-muted touch-manipulation transition-colors duration-200 before:absolute before:-inset-x-1 before:-inset-y-3 before:content-[''] desktop-sm:text-[14px] [-webkit-tap-highlight-color:transparent] [@media(hover:hover)_and_(pointer:fine)]:hover:text-fg"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>

      {/* Handwritten aside on the self-playing board */}
      <div
        aria-hidden
        className="pointer-events-none absolute right-6 bottom-[276px] z-10 flex items-end gap-1 ipad:right-14"
      >
        <Scribble rotate={-4} delay={0.2} className="text-[24px] ipad:text-[28px]">
          yes, it plays itself
        </Scribble>
        <DrawnArrow variant="swoop" flip rotate={-30} delay={0.8} className="relative top-[34px] h-[46px] w-[60px]" />
      </div>

      {/* Tetris board: a self-playing stack along the bottom */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-0 h-[268px] overflow-hidden"
      >
        <Tetris
          backgroundColor="#0C0E13"
          boardColor="#0C0E13"
          colors={["#4D6BFF"]}
          cellSize={20}
          gap={0}
          rounded={20}
          dropSpeed={1}
          movement={2}
          startFilled={true}
        />
      </div>
    </footer>
  );
}
