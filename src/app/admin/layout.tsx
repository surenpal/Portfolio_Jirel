import type { Metadata } from "next";
import type { ReactNode } from "react";
import { themeScript } from "@/lib/theme-script";
import { fontVariables } from "../fonts";
import "../globals.css";

export const metadata: Metadata = { title: "Portfolio admin", robots: { index: false, follow: false } };

export default function AdminRoot({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={fontVariables} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
