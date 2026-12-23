import { hasLocale } from "next-intl";
import createMiddleware from "next-intl/middleware";
import { type NextRequest, NextResponse } from "next/server";
import { LOCALE_COOKIE, routing } from "./i18n/routing";

const handleLocale = createMiddleware(routing);

export default function proxy(request: NextRequest) {
  if (request.nextUrl.pathname === "/") {
    const chosen = request.cookies.get(LOCALE_COOKIE)?.value;
    const locale = hasLocale(routing.locales, chosen) ? chosen : routing.defaultLocale;
    return NextResponse.redirect(new URL(`/${locale}`, request.url));
  }
  return handleLocale(request);
}

export const config = {
  // Everything except the admin area, API, uploads and files with an extension.
  matcher: ["/((?!admin|api|media|_next|_vercel|.*\\..*).*)"],
};
