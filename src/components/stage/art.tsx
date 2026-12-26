/**
 * The drawings. One object per product, used small in the opening and large in
 * its own scene. Parts that move carry a class name so GSAP can find them.
 */

const INK = "#12162B";
const type = { fontFamily: "var(--font-anybody), sans-serif", fontWeight: 850 } as const;

/* The biscuit box, front panel. The scene builds the full 3D carton around it. */
export function BoxFront({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 320 460" className={className} aria-hidden>
      <path fill="#FFB321" d="M0 0h320v460H0z" />
      <path fill="#F0601F" d="M0 300C70 250 120 330 190 290s90-50 130-24v194H0z" />
      <path fill="#C93E12" d="M0 372c80-40 130 26 200-6s90-30 120-16v110H0z" />
      <g transform="translate(160 282)">
        <Biscuit r={84} x={-54} y={18} turn={-14} />
        <Biscuit r={84} x={62} y={34} turn={22} />
        <Biscuit r={94} x={6} y={-14} turn={4} />
      </g>
      <text x="160" y="76" textAnchor="middle" fontSize="54" fill={INK} style={{ ...type, fontStretch: "84%" }}>
        MASALA
      </text>
      <text x="160" y="128" textAnchor="middle" fontSize="54" fill={INK} style={{ ...type, fontStretch: "118%" }}>
        PEANUT
      </text>
      <text x="160" y="158" textAnchor="middle" fontSize="19" fill={INK} style={{ fontWeight: 700 }}>
        crunchy tea-time biscuits
      </text>
      <path fill="#fff" opacity=".16" d="M0 0h96L22 460H0z" />
    </svg>
  );
}

function Biscuit({ r, x, y, turn }: { r: number; x: number; y: number; turn: number }) {
  const bumps = Array.from({ length: 18 }, (_, i) => (i / 18) * Math.PI * 2);
  const at = (a: number, k: number) => [(Math.cos(a) * r * k).toFixed(1), (Math.sin(a) * r * k).toFixed(1)];
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn})`}>
      <circle r={r} cy={7} fill="#7A3509" opacity=".45" />
      {bumps.map((a) => {
        const [cx, cy] = at(a, 0.93);
        return <circle key={a} cx={cx} cy={cy} r={r * 0.15} fill="#D98A3A" />;
      })}
      <circle r={r * 0.95} fill="#E9A552" />
      <circle r={r * 0.74} fill="none" stroke="#C97A2C" strokeWidth="3" strokeDasharray="2 8" strokeLinecap="round" />
      {[0.3, 1.5, 2.6, 3.7, 5].map((a, i) => {
        const [cx, cy] = at(a, i % 2 ? 0.3 : 0.52);
        return (
          <g key={a} transform={`translate(${cx} ${cy}) rotate(${i * 50})`}>
            <path d="M-13 0c0-9 9-9 13-5s13 4 13-3" fill="none" />
            <ellipse cx="-6" rx="9" ry="7.5" fill="#8E4A16" />
            <ellipse cx="7" rx="9" ry="7.5" fill="#A45B20" />
          </g>
        );
      })}
    </g>
  );
}

/* The fest robot. Parts: .bot-arm, .bot-head, .bot-eye */
export function Robot({ className, body = "#FF9EDB", trim = "#FFD541" }: { className?: string; body?: string; trim?: string }) {
  return (
    <svg viewBox="0 0 240 260" className={className} aria-hidden overflow="visible">
      <ellipse cx="120" cy="250" rx="108" ry="10" fill="#000" opacity=".28" />
      <g className="bot-body">
        <path fill={INK} d="M44 206a22 22 0 0 0 0 44h152a22 22 0 0 0 0-44z" />
        <path fill="none" stroke="#5A6390" strokeWidth="5" strokeDasharray="5 9" d="M44 210h152a18 18 0 0 1 0 36H44a18 18 0 0 1 0-36z" />
        {[56, 98, 142, 184].map((x) => (
          <g key={x}>
            <circle cx={x} cy="228" r="13" fill="#8A93BD" />
            <circle cx={x} cy="228" r="5" fill={INK} />
          </g>
        ))}
        <path fill={body} d="M62 112h116l18 94H44z" />
        <path fill="#000" opacity=".16" d="M138 112h40l18 94h-46z" />
        <path fill={trim} d="M54 158h132l5 22H49z" />
        <path fill={INK} d="M66 180l14-22h16l-14 22zM98 180l14-22h16l-14 22zM130 180l14-22h16l-14 22z" />
        {[
          [74, 126],
          [166, 126],
          [60, 194],
          [180, 194],
        ].map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="4" fill={INK} opacity=".7" />
        ))}
        <g className="bot-head">
          <path fill="#8A93BD" d="M104 92h32v24h-32z" />
          <path fill="none" stroke={INK} strokeWidth="5" d="M120 36V14" />
          <circle cx="120" cy="11" r="8" fill={trim} />
          <rect x="66" y="34" width="108" height="66" rx="16" fill={body} />
          <path fill="#000" opacity=".16" d="M140 34h18a16 16 0 0 1 16 16v34a16 16 0 0 1-16 16h-18z" />
          <rect x="78" y="48" width="84" height="34" rx="10" fill={INK} />
          <g className="bot-eye" fill="#7CF3FF">
            <rect x="90" y="57" width="18" height="16" rx="4" />
            <rect x="132" y="57" width="18" height="16" rx="4" />
          </g>
        </g>
        <g className="bot-arm">
          <path fill="none" stroke={INK} strokeWidth="13" strokeLinecap="round" strokeLinejoin="round" d="M178 130l34-22-8-44" />
          <circle cx="212" cy="108" r="10" fill={trim} />
          <path fill="#C9D0EA" d="M172 42l66-14 6 28-66 14z" />
          <path fill="#8A93BD" d="M176 58l66-14 2 12-66 14z" />
        </g>
        <circle cx="178" cy="130" r="14" fill={trim} />
      </g>
    </svg>
  );
}

/* Slide pictures. The deck puts the heading in as real text. */
export function SlideArt({ kind }: { kind: "title" | "chart" | "list" | "photo" }) {
  if (kind === "title")
    return (
      <svg viewBox="0 0 320 200" aria-hidden>
        <path fill="#0C6344" d="M0 0h320v200H0z" />
        <circle cx="236" cy="86" r="62" fill="#FFD541" />
        <g className="art-grow">
          <path fill="#5B2E12" d="M226 200l5-86h12l7 86z" />
          <circle cx="237" cy="84" r="44" fill="#2FB36F" />
          <circle cx="206" cy="108" r="28" fill="#1F9159" />
          <circle cx="268" cy="106" r="31" fill="#46CC86" />
        </g>
        <path fill="#084A32" d="M0 184c90-16 210-18 320 0v16H0z" />
      </svg>
    );
  if (kind === "chart")
    return (
      <svg viewBox="0 0 320 200" aria-hidden>
        <path fill="#fff" d="M0 0h320v200H0z" />
        {[
          [30, 104, "#F0601F"],
          [100, 80, "#FF9EDB"],
          [170, 56, "#2CCBEA"],
          [240, 34, "#2B3AE7"],
        ].map(([x, h, c]) => (
          <rect key={x} className="art-bar" x={x} y={182 - Number(h)} width="50" height={h} fill={String(c)} />
        ))}
        <path stroke={INK} strokeWidth="4" d="M18 184h284" />
      </svg>
    );
  if (kind === "list")
    return (
      <svg viewBox="0 0 320 200" aria-hidden>
        <path fill="#FFD541" d="M0 0h320v200H0z" />
        {[88, 124, 160].map((y, i) => (
          <g key={y} className="art-line">
            <circle cx="36" cy={y} r="13" fill={INK} />
            <path d={`M30 ${y}l4 5 8-10`} fill="none" stroke="#FFD541" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
            <rect x="62" y={y - 6} width={[190, 226, 150][i]} height="12" rx="6" fill={INK} opacity=".85" />
          </g>
        ))}
      </svg>
    );
  return (
    <svg viewBox="0 0 320 200" aria-hidden>
      <path fill="#8FD9F2" d="M0 0h320v200H0z" />
      <path fill="#C5C9DA" d="M0 72h160v128H0z" />
      <path fill="#9298B5" d="M14 96h38v84H14zM62 80h40v100H62zM112 104h34v76h-34z" />
      <path fill="#F5D7B6" d="M174 96h38v84h-38zM222 80h40v100h-40zM272 104h34v76h-34z" />
      <g fill="#2FB36F">
        <circle cx="194" cy="146" r="22" />
        <circle cx="244" cy="140" r="27" />
        <circle cx="292" cy="148" r="22" />
      </g>
      <path fill="#5B2E12" d="M191 160h6v24h-6zM241 160h6v24h-6zM289 162h6v22h-6z" />
      <path fill="#6D7393" d="M0 180h160v20H0z" />
      <path fill="#0C6344" d="M160 180h160v20H160z" />
      <path stroke="#fff" strokeWidth="6" d="M160 0v200" />
    </svg>
  );
}

const SIGN = "CORNER BAKERY".split("");

/* The bakery. Every fault is a part: .shop-letter .shop-awning .shop-shutter .shop-door .shop-lock */
export function Shop({ className, pin }: { className?: string; pin?: React.ReactNode }) {
  return (
    <svg viewBox="0 -210 900 800" className={className} aria-hidden overflow="visible">
      <ellipse cx="455" cy="566" rx="390" ry="20" fill="#A87B00" opacity=".5" />
      {/* tree */}
      <path fill="#5B2E12" d="M800 566l6-150h16l8 150z" />
      <g className="shop-tree">
        <circle cx="814" cy="360" r="66" fill="#1F9159" />
        <circle cx="774" cy="404" r="44" fill="#0C6344" />
        <circle cx="850" cy="402" r="48" fill="#2FB36F" />
      </g>
      {/* building */}
      <path fill="#E8502F" d="M170 92h560v474H170z" />
      <path fill="#B93718" d="M640 92h90v474h-90z" opacity=".55" />
      <g fill="#C93E1D">
        {[
          [186, 236],
          [252, 520],
          [182, 420],
          [690, 250],
          [694, 380],
          [506, 536],
        ].map(([x, y]) => (
          <path key={`${x}${y}`} d={`M${x} ${y}h30v12h-30zm14 18h30v12h-30z`} />
        ))}
      </g>
      <path fill="#fff" d="M146 62h608v38H146z" />
      <path fill="#CDD3EA" d="M146 90h608v10H146z" />
      {/* sign */}
      <path fill={INK} d="M206 122h488v78H206z" />
      <g fill="#FFD541" fontSize="46" textAnchor="middle" style={{ ...type, fontStretch: "88%" }}>
        {SIGN.map((c, i) => (
          <text key={i} className="shop-letter" x={234 + i * 36} y="177">
            {c}
          </text>
        ))}
      </g>
      {/* window */}
      <path fill="#fff" d="M194 300h320v204H194z" />
      <path fill="#BDEBFA" d="M206 312h296v180H206z" />
      <path fill="#8B4A1C" d="M206 402h296v10H206zM206 482h296v10H206z" />
      <g>
        <path fill="#D98A3A" d="M222 402c-6-44 22-54 44-46 26-10 50 8 44 46z" />
        <path stroke="#A45B20" strokeWidth="5" strokeLinecap="round" d="M244 372l8 18M266 368l6 20M288 374l2 16" />
        <path fill="#FF9EDB" d="M346 402v-32c0-14 72-14 72 0v32z" />
        <path fill="#fff" d="M340 372c0-22 84-22 84 0-8 14-14-2-22 6s-12 4-20-2-14 10-22 2-14 2-20-6z" />
        <circle cx="382" cy="352" r="8" fill="#E8502F" />
        <path fill="#E9A552" d="M448 402c-4-26 40-26 38 0z" />
        <path fill="#C97A2C" d="M224 482c-8-20 8-24 30-22l96 2c20 0 22 18 8 20z" />
        <path stroke="#fff" strokeWidth="4" strokeLinecap="round" d="M252 466l8 12M282 466l8 12M312 466l8 12" />
        <circle cx="416" cy="462" r="20" fill="#A45B20" />
        <circle cx="416" cy="462" r="7" fill="#BDEBFA" />
        <circle cx="462" cy="462" r="20" fill="#E8502F" />
        <circle cx="462" cy="462" r="7" fill="#BDEBFA" />
      </g>
      <path fill="#fff" opacity=".4" d="M226 312h48l-68 118v-84zM300 312h22L218 492h-12v-18z" />
      <g className="shop-shutter">
        {Array.from({ length: 10 }, (_, i) => (
          <g key={i}>
            <path fill="#8A93BD" d={`M200 ${306 + i * 19}h308v19H200z`} />
            <path fill="#5A6390" d={`M200 ${320 + i * 19}h308v5H200z`} />
          </g>
        ))}
        <path fill={INK} d="M322 486h64v10h-64z" />
      </g>
      {/* door */}
      <path fill="#fff" d="M546 296h150v270H546z" />
      <path fill={INK} d="M558 308h126v258H558z" />
      <g className="shop-door">
        <path fill="#0C6344" d="M558 308h126v258H558z" />
        <path fill="#BDEBFA" d="M578 330h86v116h-86z" />
        <path fill="#fff" opacity=".5" d="M578 330h36l-36 64z" />
        <path fill="#084A32" d="M578 470h86v74h-86z" />
        <circle cx="668" cy="458" r="7" fill="#FFD541" />
      </g>
      <g className="shop-lock">
        <path className="shop-shackle" fill="none" stroke={INK} strokeWidth="9" d="M676 446v-16a16 16 0 0 1 32 0v16" />
        <rect x="666" y="444" width="52" height="42" rx="8" fill="#FFD541" stroke={INK} strokeWidth="5" />
        <path fill={INK} d="M688 458h8v16h-8z" />
      </g>
      {/* awning */}
      <g className="shop-awning">
        {Array.from({ length: 11 }, (_, i) => (
          <path key={i} fill={i % 2 ? "#fff" : "#2B3AE7"} d={`M${186 + i * 48} 208h48v66a24 24 0 0 1-48 0z`} />
        ))}
        <path fill="#000" opacity=".14" d="M186 208h528v18H186z" />
      </g>
      {/* the cat */}
      <g className="shop-cat">
        <path fill={INK} d="M98 566c-16 0-22-18-16-42 4-16 8-24 10-36l-6-26 16 10h16l14-12-2 28c10 16 20 34 20 52 0 16-8 26-20 26z" />
        <path className="shop-tail" fill="none" stroke={INK} strokeWidth="11" strokeLinecap="round" d="M144 560c30 4 40-22 24-44" />
        <circle cx="104" cy="484" r="3.5" fill="#FFD541" />
        <circle cx="120" cy="483" r="3.5" fill="#FFD541" />
      </g>
      {/* map pin */}
      {pin && (
        <g className="shop-pin">
          <path fill="#2B3AE7" d="M450 52c-20-40-92-74-92-148a92 92 0 0 1 184 0c0 74-72 108-92 148z" />
          <path fill="#000" opacity=".18" d="M450 52c30-40 92-74 92-148a92 92 0 0 0-70-89c60 90 20 170-22 237z" />
          <circle cx="450" cy="-98" r="66" fill="#fff" />
          {pin}
        </g>
      )}
    </svg>
  );
}
