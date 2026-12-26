import type { Metadata } from "next";
import {
  Anek_Devanagari,
  Anek_Latin,
  Antonio,
  Archivo,
  Big_Shoulders,
  Doto,
  Familjen_Grotesk,
  Hanken_Grotesk,
  Kalam,
  M_PLUS_Rounded_1c,
  Martian_Mono,
  Pixelify_Sans,
  Schibsted_Grotesk,
  Silkscreen,
} from "next/font/google";

import "./lab.css";

/**
 * Design lab: working prototypes of candidate directions for the home page,
 * one route each, so a direction can be chosen from the real thing. Not linked
 * from the site and not indexed. Each world self-hosts its own faces here.
 */

const doto = Doto({ variable: "--font-doto", subsets: ["latin"], weight: ["400", "700", "900"] });
const schibsted = Schibsted_Grotesk({ variable: "--font-schibsted", subsets: ["latin"] });
const kalam = Kalam({ variable: "--font-kalam", subsets: ["latin"], weight: ["300", "400", "700"] });
const anek = Anek_Latin({ variable: "--font-anek", subsets: ["latin"], axes: ["wdth"] });
const shoulders = Big_Shoulders({ variable: "--font-shoulders", subsets: ["latin"], axes: ["opsz"] });
const martian = Martian_Mono({ variable: "--font-martian", subsets: ["latin"], axes: ["wdth"] });
const pixelify = Pixelify_Sans({ variable: "--font-pixelify", subsets: ["latin"] });
const silkscreen = Silkscreen({ variable: "--font-silkscreen", subsets: ["latin"], weight: ["400", "700"] });
const hanken = Hanken_Grotesk({ variable: "--font-hanken", subsets: ["latin"] });
const archivo = Archivo({ variable: "--font-archivo", subsets: ["latin"], axes: ["wdth"] });
const antonio = Antonio({ variable: "--font-antonio", subsets: ["latin"] });
const devanagari = Anek_Devanagari({ variable: "--font-devanagari", subsets: ["devanagari"], weight: ["500", "700"] });
const familjen = Familjen_Grotesk({ variable: "--font-familjen", subsets: ["latin"] });
const rounded = M_PLUS_Rounded_1c({ variable: "--font-rounded", subsets: ["latin"], weight: ["400", "700", "800"] });

export const metadata: Metadata = {
  title: "Design lab",
  robots: { index: false, follow: false },
};

export default function LabLayout({ children }: { children: React.ReactNode }) {
  return (
    <div
      data-lab
      className={`${doto.variable} ${schibsted.variable} ${kalam.variable} ${anek.variable} ${shoulders.variable} ${martian.variable} ${pixelify.variable} ${silkscreen.variable} ${hanken.variable} ${archivo.variable} ${antonio.variable} ${devanagari.variable} ${familjen.variable} ${rounded.variable}`}
    >
      {children}
    </div>
  );
}
