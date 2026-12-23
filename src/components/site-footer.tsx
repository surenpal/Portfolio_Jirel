import { useTranslations } from "next-intl";
import type { Profile } from "@/content/types";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { ExternalLink } from "./external-link";

export function SiteFooter({ profile, locale }: { profile: Profile; locale: Locale }) {
  const t = useTranslations("footer");
  return (
    <footer className="mt-auto border-t border-line">
      <div className="shell flex flex-col gap-x-8 gap-y-2 py-8 text-sm sm:flex-row sm:flex-wrap sm:items-center">
        <p className="mr-auto text-muted">
          © {new Date().getFullYear()} {profile.name[locale]}
        </p>
        <div className="flex flex-wrap gap-x-7">
          {profile.githubUrl && (
            <ExternalLink href={profile.githubUrl} className="min-h-11 hover:text-accent">
              GitHub
            </ExternalLink>
          )}
          {profile.linkedinUrl && (
            <ExternalLink href={profile.linkedinUrl} className="min-h-11 hover:text-accent">
              LinkedIn
            </ExternalLink>
          )}
          <Link href="/privacy" className="inline-flex min-h-11 items-center hover:text-accent">
            {t("privacy")}
          </Link>
          <a href="#top" className="inline-flex min-h-11 items-center hover:text-accent">
            {t("top")}
          </a>
        </div>
      </div>
    </footer>
  );
}
