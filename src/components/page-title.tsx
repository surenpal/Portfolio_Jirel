import type { ReactNode } from "react";
import { type Tone, tones } from "@/lib/tone";

/** The coloured field at the top of a page. The site header takes the same colour. */
export function PageTitle({ title, lead, tone, children }: { title: string; lead?: string; tone: Tone; children?: ReactNode }) {
  return (
    <div data-hero className={tones[tone]}>
      <div className="shell pt-10 pb-14 md:pt-16 md:pb-20">
        <h1 className="text-title">{title}</h1>
        {lead && <p className="mt-4 max-w-[42rem] text-lg text-muted">{lead}</p>}
        {children}
      </div>
    </div>
  );
}
