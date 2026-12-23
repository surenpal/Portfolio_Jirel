import { Newsreader, Zen_Kaku_Gothic_New, Zen_Old_Mincho } from "next/font/google";

// Japanese fonts are split into many small files, and the browser loads only
// the ones a page needs. Preloading them all would be slower.
const body = Zen_Kaku_Gothic_New({ weight: ["400", "700"], variable: "--font-body", preload: false, display: "swap" });
const mincho = Zen_Old_Mincho({ weight: "700", variable: "--font-mincho", preload: false, display: "swap" });
const latin = Newsreader({ weight: "500", subsets: ["latin"], variable: "--font-serif-latin", preload: false, display: "swap" });

export const fontVariables = `${body.variable} ${mincho.variable} ${latin.variable}`;
