import Link from "next/link";
import type { ReactNode } from "react";
import { signOut } from "@/lib/admin/actions";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";

const pages = [
  ["/admin/messages", "Messages"],
  ["/admin/projects", "Projects"],
  ["/admin/profile", "Profile"],
  ["/admin/skills", "Skills"],
  ["/admin/career", "Career"],
] as const;

export default async function PrivateLayout({ children }: { children: ReactNode }) {
  await requireAdmin();
  const unread = await db().contactMessage.count({ where: { status: "NEW" } });
  return (
    <>
      <header className="border-b border-line bg-surface">
        <div className="shell flex flex-wrap items-center gap-x-6 py-3">
          <Link href="/admin" className="flex min-h-11 items-center font-bold">
            Portfolio admin
          </Link>
          <nav aria-label="Admin" className="order-last flex w-full flex-wrap gap-x-6 md:order-none md:w-auto">
            {pages.map(([href, label]) => (
              <Link key={href} href={href} className="flex min-h-11 items-center hover:text-accent">
                {label}
                {href === "/admin/messages" && unread > 0 && ` (${unread} new)`}
              </Link>
            ))}
          </nav>
          <div className="ml-auto flex gap-x-6">
            <a href="/ja" target="_blank" className="flex min-h-11 items-center hover:text-accent">
              View site
            </a>
            <form action={signOut}>
              <button type="submit" className="min-h-11 cursor-pointer hover:text-accent">
                Sign out
              </button>
            </form>
          </div>
        </div>
      </header>
      <main className="shell py-10">{children}</main>
    </>
  );
}
