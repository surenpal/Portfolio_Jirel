"use client";

import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { Link, usePathname } from "@/i18n/navigation";
import { MenuIcon } from "./icons";
import { LanguageSwitch } from "./language-switch";
import { ThemeToggle } from "./theme-toggle";

const items = [
  { href: "/projects", key: "projects" },
  { href: "/about", key: "about" },
  { href: "/contact", key: "contact" },
] as const;

export function SiteHeader({ name }: { name: string }) {
  const t = useTranslations("nav");
  const pathname = usePathname();
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);

  const isCurrent = (href: string) => pathname === href || pathname.startsWith(`${href}/`);
  const close = () => dialog.current?.close();

  // Close the menu when the window grows past the phone layout.
  useEffect(() => {
    const wide = matchMedia("(min-width: 48rem)");
    wide.addEventListener("change", close);
    return () => wide.removeEventListener("change", close);
  }, []);

  function openMenu() {
    dialog.current?.showModal();
    setOpen(true);
  }

  return (
    <header>
      <div className="shell flex h-18 items-center justify-between gap-4 md:h-22">
      <Link href="/" className="flex min-h-11 items-center text-lg font-black whitespace-nowrap">
        {name}
      </Link>

      <nav aria-label={t("label")} className="ml-auto hidden md:block">
        <ul className="flex gap-1">
          {items.map((item) => (
            <li key={item.key}>
              <Link
                href={item.href}
                aria-current={isCurrent(item.href) ? "page" : undefined}
                className="flex min-h-11 items-center rounded-full px-3 font-bold whitespace-nowrap lg:px-4 hover:bg-ink hover:text-bg aria-[current=page]:bg-ink aria-[current=page]:text-bg"
              >
                {t(item.key)}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <div className="hidden items-center gap-2 md:flex">
        <LanguageSwitch />
        <ThemeToggle label={t("theme")} />
      </div>

      <button
        type="button"
        onClick={openMenu}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label={t("menu")}
        className="-mr-2.5 grid size-11 place-items-center md:hidden"
      >
        <MenuIcon open={false} />
      </button>

      </div>

      <dialog
        ref={dialog}
        aria-label={t("menu")}
        onClose={() => setOpen(false)}
        className="m-0 h-dvh max-h-none w-full max-w-none bg-bg text-ink md:hidden"
      >
        <div className="flex h-full flex-col">
          <div className="shell flex h-18 shrink-0 items-center justify-between">
            <span className="font-bold">{name}</span>
            <button type="button" onClick={close} aria-label={t("close")} className="-mr-2.5 grid size-11 place-items-center">
              <MenuIcon open />
            </button>
          </div>
          {/* Links sit low on the screen, where a thumb reaches them. */}
          <nav aria-label={t("label")} className="shell mt-auto">
            <ul>
              {items.map((item) => (
                <li key={item.key} className="border-t border-line">
                  <Link
                    href={item.href}
                    onClick={close}
                    aria-current={isCurrent(item.href) ? "page" : undefined}
                    className="flex min-h-20 items-center text-4xl font-black aria-[current=page]:underline aria-[current=page]:decoration-4 aria-[current=page]:underline-offset-8"
                  >
                    {t(item.key)}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="shell flex items-center justify-between border-t border-line py-4">
            <LanguageSwitch />
            <ThemeToggle label={t("theme")} />
          </div>
        </div>
      </dialog>
    </header>
  );
}
