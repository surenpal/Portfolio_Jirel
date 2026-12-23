import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { ArrowIcon } from "./icons";

export function ContactBand() {
  const t = useTranslations("contact");
  return (
    <section className="tone-coral">
      <div className="shell grid gap-8 py-20 md:grid-cols-[1fr_auto] md:items-center md:py-28">
        <div>
          <h2 className="text-title">{t("bandTitle")}</h2>
          <p className="mt-4 text-lg text-muted">{t("bandText")}</p>
        </div>
        <Link href="/contact" className="button justify-self-start px-8 text-lg md:min-h-16">
          {t("bandButton")}
          <ArrowIcon />
        </Link>
      </div>
    </section>
  );
}
