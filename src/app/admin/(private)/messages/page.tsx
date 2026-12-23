import Link from "next/link";
import { MessageList } from "@/components/admin/message-list";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";

const PAGE_SIZE = 30;

export default async function MessagesPage({ searchParams }: { searchParams: Promise<{ show?: string; page?: string }> }) {
  await requireAdmin();
  const query = await searchParams;
  const archived = query.show === "archived";
  const page = Math.max(1, Math.trunc(Number(query.page)) || 1);
  const messages = await db().contactMessage.findMany({
    where: archived ? { status: "ARCHIVED" } : { status: { not: "ARCHIVED" } },
    orderBy: { createdAt: "desc" },
    skip: (page - 1) * PAGE_SIZE,
    take: PAGE_SIZE + 1,
    include: { deliveries: true },
  });
  const address = (next: number) => `/admin/messages?show=${archived ? "archived" : "inbox"}&page=${next}`;
  return (
    <>
      <div className="mb-6 flex flex-wrap items-baseline justify-between gap-x-8">
        <h1 className="text-section">{archived ? "Archived messages" : "Messages"}</h1>
        <Link href={archived ? "/admin/messages" : "/admin/messages?show=archived"} className="link">
          {archived ? "Back to the inbox" : "Show archived"}
        </Link>
      </div>
      <MessageList messages={messages.slice(0, PAGE_SIZE)} />
      <div className="mt-6 flex gap-6">
        {page > 1 && (
          <Link href={address(page - 1)} className="link">
            Newer
          </Link>
        )}
        {messages.length > PAGE_SIZE && (
          <Link href={address(page + 1)} className="link">
            Older
          </Link>
        )}
      </div>
    </>
  );
}
