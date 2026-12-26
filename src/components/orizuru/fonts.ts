import { Alegreya_Sans, Shippori_Mincho, Tenor_Sans } from "next/font/google";

/** The orizuru world's three voices: display, body and the kanji fold names. */
export const tenor = Tenor_Sans({ variable: "--font-tenor", subsets: ["latin"], weight: "400" });
export const alegreya = Alegreya_Sans({ variable: "--font-alegreya", subsets: ["latin"], weight: ["400", "500", "700"] });
// Kanji come through unicode-range on demand; only the latin subset preloads.
export const mincho = Shippori_Mincho({ variable: "--font-mincho", subsets: ["latin"], weight: ["500", "700"] });

export const orizuruFonts = `${tenor.variable} ${alegreya.variable} ${mincho.variable}`;
