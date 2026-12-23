import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { ArrowIcon } from "./icons";

export function ContactBand() {
  const t = useTranslations("contact");
  return (
    <section className="shell pb-20 md:pb-28">
      <div className="grid gap-8 border-t-2 border-accent pt-10 md:grid-cols-[1fr_auto] md:items-end">
        <div>
          <h2 className="text-title">{t("bandTitle")}</h2>
          <p className="mt-4 text-lg text-muted">{t("bandText")}</p>
        </div>
        <Link href="/contact" className="button justify-self-start">
          {t("bandButton")}
          <ArrowIcon />
        </Link>
      </div>
    </section>
  );
}
