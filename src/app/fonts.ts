import { Schibsted_Grotesk, Zen_Kaku_Gothic_New } from "next/font/google";

// Japanese fonts are split into many small files, and the browser loads only
// the ones a page needs. Preloading them all would be slower.
const japanese = Zen_Kaku_Gothic_New({ weight: ["400", "700", "900"], variable: "--font-japanese", preload: false, display: "swap" });
// Latin letters and digits, in English and inside Japanese text.
const latin = Schibsted_Grotesk({ subsets: ["latin"], variable: "--font-latin", display: "swap", adjustFontFallback: false });

export const fontVariables = `${japanese.variable} ${latin.variable}`;
