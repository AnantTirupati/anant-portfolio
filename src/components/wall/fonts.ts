import { Anybody, Hanken_Grotesk } from "next/font/google";

/** Display: its width axis runs 50 to 150, so a name can physically widen. */
const anybody = Anybody({ variable: "--font-anybody", subsets: ["latin"], axes: ["wdth"] });
const hanken = Hanken_Grotesk({ variable: "--font-hanken", subsets: ["latin"] });

export const wallFonts = `${anybody.variable} ${hanken.variable}`;
