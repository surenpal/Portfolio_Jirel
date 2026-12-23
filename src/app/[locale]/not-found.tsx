import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

export default function NotFound() {
  const t = useTranslations("notFound");
  return (
    <div data-hero className="tone-blue grow">
      <div className="shell py-20 md:py-36">
      <h1 className="text-title">{t("title")}</h1>
      <p className="mt-4 text-lg text-muted">{t("text")}</p>
      <Link href="/" className="button mt-8">
        {t("home")}
      </Link>
    </div>
    </div>
  );
}
