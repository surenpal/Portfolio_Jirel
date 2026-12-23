import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { ExternalIcon } from "./icons";

export function ExternalLink({ href, className, children }: { href: string; className?: string; children: ReactNode }) {
  const t = useTranslations("projects");
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={`inline-flex items-center gap-1.5 ${className ?? ""}`}>
      {children}
      <ExternalIcon />
      <span className="sr-only">({t("newTab")})</span>
    </a>
  );
}
