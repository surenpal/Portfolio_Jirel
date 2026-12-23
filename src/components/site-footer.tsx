import { useTranslations } from "next-intl";
import type { Profile } from "@/content/types";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { ExternalLink } from "./external-link";

export function SiteFooter({ profile, locale }: { profile: Profile; locale: Locale }) {
  const t = useTranslations("footer");
  const nav = useTranslations("nav");
  const link = "min-h-11 inline-flex items-center underline-offset-4 hover:underline";
  return (
    <footer className="tone-night mt-auto">
      <div className="shell py-14 md:py-20">
        <div className="grid gap-10 md:grid-cols-[1.6fr_1fr_1fr]">
          <div>
            <p className="text-2xl font-black">{profile.name[locale]}</p>
            <p className="mt-1 text-muted">
              {profile.title[locale]}
              {locale === "ja" ? "、" : ", "}
              {profile.location[locale]}
            </p>
          </div>
          <div className="flex flex-col items-start">
            <Link href="/projects" className={link}>
              {nav("projects")}
            </Link>
            <Link href="/about" className={link}>
              {nav("about")}
            </Link>
            <Link href="/contact" className={link}>
              {nav("contact")}
            </Link>
          </div>
          <div className="flex flex-col items-start">
            {profile.githubUrl && (
              <ExternalLink href={profile.githubUrl} className={link}>
                GitHub
              </ExternalLink>
            )}
            {profile.linkedinUrl && (
              <ExternalLink href={profile.linkedinUrl} className={link}>
                LinkedIn
              </ExternalLink>
            )}
          </div>
        </div>
        <div className="mt-12 flex flex-wrap items-center gap-x-5 border-t border-line pt-5 text-sm">
          <p className="mr-auto text-muted">
            © {new Date().getFullYear()} {profile.name[locale]}
          </p>
          <Link href="/privacy" className={link}>
            {t("privacy")}
          </Link>
          <a href="#top" className={link}>
            {t("top")}
          </a>
        </div>
      </div>
    </footer>
  );
}
