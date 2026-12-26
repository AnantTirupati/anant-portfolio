"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

import { featuredProjects, type Project } from "@/lib/projects";
import { site } from "@/lib/site";

/**
 * Direction D: a one-bit desktop. The portfolio is a small black-and-white
 * computer: a menu bar, his own pixel icons, overlapping windows you can drag,
 * a Projects folder whose items open as windows, screenshots dithered to one
 * bit in the browser. Dither stands in for every grey; pressing inverts.
 * On phones the windows tile into one column.
 */

const INK = "#000";
const PAPER = "#fff";
const title = { fontFamily: "var(--font-pixelify)" } as const;
const tiny = { fontFamily: "var(--font-silkscreen)" } as const;

/** 50% and 25% dithers as crisp 1-bit tiles. */
const DITHER_50 = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='2' height='2' shape-rendering='crispEdges'><rect width='1' height='1' fill='black'/><rect x='1' y='1' width='1' height='1' fill='black'/></svg>")`;
const DITHER_25 = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='4' height='4' shape-rendering='crispEdges'><rect width='4' height='4' fill='white'/><rect width='1' height='1' fill='black'/><rect x='2' y='2' width='1' height='1' fill='black'/></svg>")`;

/* ------------------------------------------------------------- pixel icons */

/** 16x16 icons drawn as pixel maps: '#' ink, '.' paper, ' ' clear. */
const ICONS: Record<string, string[]> = {
  folder: [
    "                ",
    " #####          ",
    "#.....#         ",
    "#......######## ",
    "#.............# ",
    "################",
    "#..............#",
    "#..............#",
    "#..............#",
    "#..............#",
    "#..............#",
    "#..............#",
    "#..............#",
    "################",
    "                ",
    "                ",
  ],
  doc: [
    "  #########     ",
    "  #.......##    ",
    "  #.......#.#   ",
    "  #.......####  ",
    "  #..####....#  ",
    "  #..........#  ",
    "  #..######..#  ",
    "  #..........#  ",
    "  #..######..#  ",
    "  #..........#  ",
    "  #..####....#  ",
    "  #..........#  ",
    "  #..........#  ",
    "  ############  ",
    "                ",
    "                ",
  ],
  app: [
    "                ",
    " ############## ",
    " #............# ",
    " #.##########.# ",
    " #.#........#.# ",
    " #.#.######.#.# ",
    " #.#........#.# ",
    " #.#.####...#.# ",
    " #.#........#.# ",
    " #.##########.# ",
    " #............# ",
    " ############## ",
    "    ##....##    ",
    "  ############  ",
    "                ",
    "                ",
  ],
  mail: [
    "                ",
    "                ",
    "################",
    "##............##",
    "#.#..........#.#",
    "#..#........#..#",
    "#...#......#...#",
    "#....#....#....#",
    "#.....####.....#",
    "#..............#",
    "#..............#",
    "################",
    "                ",
    "                ",
    "                ",
    "                ",
  ],
  star: [
    "       ##       ",
    "      #..#      ",
    "      #..#      ",
    "     #....#     ",
    "######....######",
    "#..............#",
    " #............# ",
    "  #..........#  ",
    "   #........#   ",
    "   #...##...#   ",
    "  #...#  #...#  ",
    "  #..#    #..#  ",
    " #..#      #..# ",
    " ###        ### ",
    "                ",
    "                ",
  ],
};

function PixelIcon({ name, size = 32, inverted = false }: { name: keyof typeof ICONS; size?: number; inverted?: boolean }) {
  const map = ICONS[name];
  return (
    <svg aria-hidden width={size} height={size} viewBox="0 0 16 16" shapeRendering="crispEdges">
      {map.flatMap((row, y) =>
        row.split("").map((c, x) =>
          c === " " ? null : (
            <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill={(c === "#") !== inverted ? INK : PAPER} />
          ),
        ),
      )}
    </svg>
  );
}

/* ----------------------------------------------------------- dithered image */

/** The screenshot, reduced to one bit with an ordered (Bayer 4x4) dither. */
function Dithered({ src, alt, colour }: { src: string; alt: string; colour: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const img = new window.Image();
    img.src = src;
    img.onload = () => {
      const c = canvas.current;
      if (!c) return;
      const w = 360;
      const h = Math.round((w * 10) / 16);
      c.width = w;
      c.height = h;
      const ctx = c.getContext("2d", { willReadFrequently: true });
      if (!ctx) return;
      const scale = Math.max(w / img.width, h / img.height);
      ctx.drawImage(img, 0, 0, img.width * scale, img.height * scale);
      const data = ctx.getImageData(0, 0, w, h);
      const B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const i = (y * w + x) * 4;
          const l = 0.299 * data.data[i] + 0.587 * data.data[i + 1] + 0.114 * data.data[i + 2];
          const v = l > ((B[(y % 4) * 4 + (x % 4)] + 0.5) / 16) * 255 ? 255 : 0;
          data.data[i] = data.data[i + 1] = data.data[i + 2] = v;
        }
      }
      ctx.putImageData(data, 0, 0);
    };
  }, [src]);

  return (
    <div className="relative aspect-[16/10] w-full overflow-hidden border-2" style={{ borderColor: INK }}>
      <canvas
        ref={canvas}
        role="img"
        aria-label={alt}
        className="absolute inset-0 size-full"
        style={{ imageRendering: "pixelated", visibility: colour ? "hidden" : "visible" }}
      />
      {colour && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={alt} className="absolute inset-0 size-full object-cover object-top" />
      )}
    </div>
  );
}

/* ----------------------------------------------------------------- windows */

type Win = { id: string; x: number; y: number; w: number; open: boolean };

function Window({
  win,
  label,
  active,
  onFocus,
  onClose,
  onMove,
  status,
  children,
}: {
  win: Win;
  label: string;
  active: boolean;
  onFocus: () => void;
  onClose: () => void;
  onMove: (x: number, y: number) => void;
  status?: React.ReactNode;
  children: React.ReactNode;
}) {
  const drag = useRef<{ dx: number; dy: number } | null>(null);
  return (
    <section
      aria-label={label}
      onPointerDown={onFocus}
      className="relative flex flex-col border-2 bg-white"
      style={{
        borderColor: INK,
        // the one-bit window shadow: one solid step to the lower right
        boxShadow: `3px 3px 0 ${INK}`,
      }}
    >
      <header
        className="flex h-7 cursor-grab touch-none items-center gap-2 border-b-2 px-1.5 select-none active:cursor-grabbing"
        style={{
          borderColor: INK,
          backgroundImage: active ? `repeating-linear-gradient(180deg, ${INK} 0 1px, ${PAPER} 1px 3px)` : undefined,
          backgroundSize: "100% 3px",
          backgroundPosition: "0 6px",
          backgroundRepeat: "repeat-x",
          backgroundClip: "content-box",
        }}
        onPointerDown={(e) => {
          if (!window.matchMedia("(min-width: 64rem)").matches) return;
          (e.target as HTMLElement).setPointerCapture(e.pointerId);
          drag.current = { dx: e.clientX - win.x, dy: e.clientY - win.y };
        }}
        onPointerMove={(e) => {
          if (drag.current) onMove(e.clientX - drag.current.dx, e.clientY - drag.current.dy);
        }}
        onPointerUp={() => (drag.current = null)}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label={`Close ${label}`}
          className="relative z-10 size-4 shrink-0 border-2 bg-white before:absolute before:-inset-2 before:content-[''] active:bg-black"
          style={{ borderColor: INK }}
        />
        <h2 className="mx-auto bg-white px-2 text-[15px] leading-none" style={title}>
          {label}
        </h2>
        <span className="size-4 shrink-0" />
      </header>
      <div className="min-h-0 flex-1">{children}</div>
      {status && (
        <footer className="flex h-6 items-center justify-between border-t-2 px-2 text-[10px] uppercase" style={{ ...tiny, borderColor: INK }}>
          {status}
        </footer>
      )}
    </section>
  );
}

/** A one-bit push button: pressing inverts; the default button wears a heavy ring. */
function Btn({
  children,
  href,
  onClick,
  primary = false,
  external = false,
}: {
  children: React.ReactNode;
  href?: string;
  onClick?: () => void;
  primary?: boolean;
  external?: boolean;
}) {
  const cls =
    "inline-flex items-center justify-center rounded-[8px] border-2 bg-white px-4 py-1.5 text-[15px] leading-none active:bg-black active:text-white hover:bg-black hover:text-white transition-none";
  const ring = primary ? { boxShadow: `0 0 0 2px ${PAPER}, 0 0 0 5px ${INK}`, margin: "4px" } : undefined;
  const style = { ...title, borderColor: INK, ...ring };
  if (href) {
    return external ? (
      <a href={href} target="_blank" rel="noopener noreferrer" className={cls} style={style}>
        {children}
      </a>
    ) : href.startsWith("/") ? (
      <Link href={href} className={cls} style={style}>
        {children}
      </Link>
    ) : (
      <a href={href} className={cls} style={style}>
        {children}
      </a>
    );
  }
  return (
    <button type="button" onClick={onClick} className={cls} style={style}>
      {children}
    </button>
  );
}

/* ----------------------------------------------------------------- desktop */

export function OneBit() {
  const desk = useRef<HTMLDivElement>(null);
  const [wins, setWins] = useState<Record<string, Win>>({});
  const [order, setOrder] = useState<string[]>(["log", "readme", "projects", "project"]);
  const [project, setProject] = useState<Project>(featuredProjects[0]);
  const [colour, setColour] = useState(false);
  const [now, setNow] = useState("");

  // Lay the windows out against the desk's real size.
  useEffect(() => {
    const lay = () => {
      const W = desk.current?.clientWidth ?? 1440;
      const H = desk.current?.clientHeight ?? 860;
      setWins((prev) => ({
        readme: prev.readme ?? { id: "readme", x: Math.round(W * 0.03), y: 28, w: Math.min(620, W * 0.44), open: true },
        projects: prev.projects ?? { id: "projects", x: Math.round(W * 0.5), y: 40, w: Math.min(430, W * 0.32), open: true },
        project: prev.project ?? { id: "project", x: Math.round(W * 0.2), y: Math.round(H * 0.44), w: Math.min(760, W * 0.54), open: true },
        log: prev.log ?? { id: "log", x: Math.round(W * 0.7), y: Math.round(H * 0.5), w: Math.min(320, W * 0.22), open: true },
      }));
    };
    lay();
    window.addEventListener("resize", lay);
    return () => window.removeEventListener("resize", lay);
  }, []);

  useEffect(() => {
    const tick = () => setNow(new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }));
    tick();
    const t = setInterval(tick, 30_000);
    return () => clearInterval(t);
  }, []);

  const focus = useCallback((id: string) => setOrder((o) => [...o.filter((x) => x !== id), id]), []);
  const set = (id: string, patch: Partial<Win>) => setWins((w) => ({ ...w, [id]: { ...w[id], ...patch } }));
  const open = (id: string) => {
    set(id, { open: true });
    focus(id);
  };
  const close = (id: string) => set(id, { open: false });
  const move = (id: string, x: number, y: number) => {
    const W = desk.current?.clientWidth ?? 1440;
    const H = desk.current?.clientHeight ?? 860;
    set(id, { x: Math.max(-200, Math.min(W - 80, x)), y: Math.max(0, Math.min(H - 40, y)) });
  };
  const openProject = (p: Project) => {
    setProject(p);
    setColour(false);
    open("project");
  };

  // Esc closes the frontmost window.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      const top = [...order].reverse().find((id) => wins[id]?.open);
      if (top) close(top);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const z = (id: string) => order.indexOf(id) + 1;
  const active = [...order].reverse().find((id) => wins[id]?.open);
  const ready = Object.keys(wins).length > 0;

  const winProps = (id: string, label: string) => ({
    win: wins[id],
    label,
    active: active === id,
    onFocus: () => focus(id),
    onClose: () => close(id),
    onMove: (x: number, y: number) => move(id, x, y),
  });

  return (
    <div className="flex min-h-dvh flex-col bg-white text-black selection:bg-black selection:text-white" style={{ fontFamily: "var(--font-hanken)" }}>
      {/* Menu bar */}
      <nav aria-label="Menu" className="relative z-[100] flex h-7 items-center gap-5 border-b-2 bg-white px-3 text-[14px]" style={{ ...title, borderColor: INK }}>
        <span className="flex items-center gap-1.5 font-bold">
          <PixelIcon name="app" size={16} /> Anant
        </span>
        <button type="button" className="hover:bg-black hover:text-white" onClick={() => open("projects")}>
          Work
        </button>
        <button type="button" className="hover:bg-black hover:text-white" onClick={() => open("log")}>
          Proof
        </button>
        <a className="hover:bg-black hover:text-white" href={`mailto:${site.email}`}>
          Contact
        </a>
        <span className="ml-auto text-[12px]" style={tiny} suppressHydrationWarning>
          {now}
        </span>
      </nav>

      {/* The desk */}
      <div
        ref={desk}
        className="relative flex-1 p-3 desktop-sm:h-[calc(100dvh-28px)] desktop-sm:min-h-[760px] desktop-sm:overflow-hidden desktop-sm:p-0"
        style={{ backgroundImage: DITHER_25, backgroundSize: "4px 4px", imageRendering: "pixelated" }}
      >
        {/* Desktop icons, down the right edge */}
        <ul className="mb-3 flex gap-2 desktop-sm:absolute desktop-sm:top-4 desktop-sm:right-4 desktop-sm:mb-0 desktop-sm:flex-col desktop-sm:gap-3">
          {[
            { id: "projects", label: "Projects", icon: "folder" as const, act: () => open("projects") },
            { id: "readme", label: "Readme.txt", icon: "doc" as const, act: () => open("readme") },
            { id: "log", label: "Activity.log", icon: "star" as const, act: () => open("log") },
            { id: "mail", label: "Mail", icon: "mail" as const, act: () => (window.location.href = `mailto:${site.email}`) },
          ].map((it) => (
            <li key={it.id}>
              <button type="button" onClick={it.act} className="group flex w-[84px] flex-col items-center gap-1 focus-visible:outline-2">
                <span className="bg-white p-0.5">
                  <PixelIcon name={it.icon} />
                </span>
                <span className="bg-white px-1 text-[13px] leading-tight group-hover:bg-black group-hover:text-white group-active:bg-black group-active:text-white" style={title}>
                  {it.label}
                </span>
              </button>
            </li>
          ))}
        </ul>

        {ready && (
          <div className="flex flex-col gap-4 desktop-sm:contents">
            {/* Readme */}
            {wins.readme.open && (
              <div className="desktop-sm:absolute desktop-sm:top-(--y) desktop-sm:left-(--x) desktop-sm:w-(--w)" style={{ zIndex: z("readme"), ["--x" as string]: `${wins.readme.x}px`, ["--y" as string]: `${wins.readme.y}px`, ["--w" as string]: `${wins.readme.w}px` }}>
                <Window {...winProps("readme", "Readme.txt")} status={<><span>1 item</span><span>{site.name}</span></>}>
                  <div className="px-6 pt-6 pb-5">
                    <h1 className="text-[42px] leading-[0.95] font-bold uppercase ipad:text-[56px]" style={title}>
                      Anant Tirupati.
                      <br />
                      Plans it. Ships it.
                    </h1>
                    <p className="mt-4 max-w-[46ch] text-[16px] leading-relaxed">
                      Full-stack and AI developer, CSE student. Four products, all live, each one planned before it was
                      built. Open the Projects folder to look inside.
                    </p>
                    <div className="mt-5 flex flex-wrap items-center gap-4">
                      <Btn primary onClick={() => open("projects")}>
                        Open Projects
                      </Btn>
                      <Btn href={`mailto:${site.email}`}>Email me</Btn>
                    </div>
                  </div>
                </Window>
              </div>
            )}

            {/* Projects folder */}
            {wins.projects.open && (
              <div className="desktop-sm:absolute desktop-sm:top-(--y) desktop-sm:left-(--x) desktop-sm:w-(--w)" style={{ zIndex: z("projects"), ["--x" as string]: `${wins.projects.x}px`, ["--y" as string]: `${wins.projects.y}px`, ["--w" as string]: `${wins.projects.w}px` }}>
                <Window {...winProps("projects", "Projects")} status={<><span>{featuredProjects.length} items</span><span>all live</span></>}>
                  <ul className="grid grid-cols-2 gap-x-2 gap-y-4 p-5">
                    {featuredProjects.map((p) => {
                      const sel = project.slug === p.slug && wins.project.open;
                      return (
                        <li key={p.slug}>
                          <button type="button" onClick={() => openProject(p)} aria-pressed={sel} className="group flex w-full flex-col items-center gap-1.5">
                            <span className={sel ? "bg-black p-0.5" : "bg-white p-0.5"}>
                              <PixelIcon name="app" inverted={sel} />
                            </span>
                            <span
                              className={`px-1 text-[14px] leading-tight group-hover:bg-black group-hover:text-white ${sel ? "bg-black text-white" : ""}`}
                              style={title}
                            >
                              {p.name}
                            </span>
                            <span className="text-[10px] uppercase" style={tiny}>
                              {p.headline.value}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </Window>
              </div>
            )}

            {/* The open project */}
            {wins.project.open && (
              <div className="desktop-sm:absolute desktop-sm:top-(--y) desktop-sm:left-(--x) desktop-sm:w-(--w)" style={{ zIndex: z("project"), ["--x" as string]: `${wins.project.x}px`, ["--y" as string]: `${wins.project.y}px`, ["--w" as string]: `${wins.project.w}px` }}>
                <Window
                  {...winProps("project", `${project.name} — ${project.domain}`)}
                  status={
                    <>
                      <span>{project.role.split(".")[0]}</span>
                      <span>live</span>
                    </>
                  }
                >
                  <div className="grid gap-5 p-4 ipad:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
                    <div>
                      <Dithered src={project.image} alt={`${project.name}, the live product`} colour={colour} />
                      <label className="mt-2 flex cursor-pointer items-center gap-2 text-[13px]" style={title}>
                        <input type="checkbox" checked={colour} onChange={(e) => setColour(e.target.checked)} className="peer sr-only" />
                        <span aria-hidden className="grid size-4 place-items-center border-2 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2" style={{ borderColor: INK }}>
                          {colour && (
                            <svg viewBox="0 0 8 8" width="10" height="10" shapeRendering="crispEdges" aria-hidden>
                              <path d="M1 4h1v1h1v1h1V5h1V4h1V3h1V2h1v1H7v1H6v1H5v1H4v1H3V6H2V5H1z" />
                            </svg>
                          )}
                        </span>
                        Show in colour
                      </label>
                    </div>
                    <div className="flex flex-col">
                      <p className="text-[12px] uppercase" style={tiny}>
                        {project.tagline}
                      </p>
                      <p className="mt-2 text-[56px] leading-none font-bold" style={title}>
                        {project.headline.value}
                      </p>
                      <p className="mt-1 text-[14px]">{project.headline.label}</p>
                      <p className="mt-3 text-[14px] leading-relaxed">{project.summary}</p>
                      <div className="mt-auto flex flex-wrap gap-2 pt-4">
                        <Btn primary href={project.url} external>
                          Open live
                        </Btn>
                        <Btn href={project.repo} external>
                          Source
                        </Btn>
                        <Btn href={`/work/${project.slug}`}>Read the build</Btn>
                      </div>
                    </div>
                  </div>
                </Window>
              </div>
            )}

            {/* Activity log: real facts, numbered, no invented timestamps */}
            {wins.log.open && (
              <div className="desktop-sm:absolute desktop-sm:top-(--y) desktop-sm:left-(--x) desktop-sm:w-(--w)" style={{ zIndex: z("log"), ["--x" as string]: `${wins.log.x}px`, ["--y" as string]: `${wins.log.y}px`, ["--w" as string]: `${wins.log.w}px` }}>
                <Window {...winProps("log", "Activity.log")} status={<><span>Ready</span><span>{site.publicRepos} repos</span></>}>
                  <ol className="flex flex-col gap-1 p-3 text-[13px] leading-snug">
                    {[
                      ...featuredProjects.map((p) => `Shipped ${p.name}: ${p.headline.value} ${p.headline.label}`),
                      ...site.recognition.map((r) => `${r.title}, ${r.detail.toLowerCase()}`),
                    ].map((line, k) => (
                      <li key={line} className="flex gap-2">
                        <span className="shrink-0 text-[10px] leading-[18px]" style={tiny}>
                          {String(k + 1).padStart(3, "0")}
                        </span>
                        {line}
                      </li>
                    ))}
                  </ol>
                </Window>
              </div>
            )}
          </div>
        )}

        {/* The desk's own dither shows through on phones too */}
        <span aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 hidden h-1 desktop-sm:block" style={{ backgroundImage: DITHER_50, backgroundSize: "2px 2px" }} />
      </div>
    </div>
  );
}
