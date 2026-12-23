import Link from "next/link";
import { MessageList } from "@/components/admin/message-list";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";

export default async function AdminHome() {
  await requireAdmin();
  const [unread, total, failed, published, drafts, latest] = await Promise.all([
    db().contactMessage.count({ where: { status: "NEW" } }),
    db().contactMessage.count(),
    db().emailDelivery.count({ where: { status: "FAILED" } }),
    db().project.count({ where: { published: true } }),
    db().project.count({ where: { published: false } }),
    db().contactMessage.findMany({ where: { status: { not: "ARCHIVED" } }, orderBy: { createdAt: "desc" }, take: 5, include: { deliveries: true } }),
  ]);
  const figures = [
    ["New messages", unread],
    ["All messages", total],
    ["Failed emails", failed],
    ["Published projects", published],
    ["Draft projects", drafts],
  ] as const;
  return (
    <>
      <h1 className="text-section">Overview</h1>
      <dl className="mt-6 flex flex-wrap gap-x-12 gap-y-4">
        {figures.map(([label, value]) => (
          <div key={label}>
            <dt className="text-sm text-muted">{label}</dt>
            <dd className="text-2xl tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      <h2 className="mt-12 mb-4 text-2xl">Latest messages</h2>
      <MessageList messages={latest} />
      <p className="mt-10 text-muted">
        Visitor numbers are in{" "}
        <Link href="https://vercel.com/docs/analytics" className="link">
          Vercel Web Analytics
        </Link>
        , in your Vercel project.
      </p>
    </>
  );
}
