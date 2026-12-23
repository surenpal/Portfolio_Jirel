"use client";

import { useTranslations } from "next-intl";
import { useEffect } from "react";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const t = useTranslations("error");
  useEffect(() => console.error(error), [error]);
  return (
    <div data-hero className="tone-blue grow">
      <div className="shell py-20 md:py-36">
      <h1 className="text-title">{t("title")}</h1>
      <p className="mt-4 text-lg text-muted">{t("text")}</p>
      <button type="button" onClick={reset} className="button mt-8 cursor-pointer">
        {t("retry")}
      </button>
    </div>
    </div>
  );
}
