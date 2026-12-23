import Link from "next/link";
import { notFound } from "next/navigation";
import { ActionButton } from "@/components/admin/form";
import { formatDate } from "@/components/admin/message-list";
import { deleteMessage, resendEmails, setMessageStatus } from "@/lib/admin/actions";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";

const kinds = { OWNER_NOTICE: "Notice to you", VISITOR_CONFIRMATION: "Confirmation to the visitor" };
const results = { PENDING: "Waiting", SENT: "Sent", FAILED: "Failed" };

export default async function MessagePage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const message = await db().contactMessage.findUnique({ where: { id }, include: { deliveries: { orderBy: { kind: "asc" } } } });
  if (!message) notFound();
  const unsent = message.deliveries.some((delivery) => delivery.status !== "SENT");

  return (
    <div className="max-w-[46rem]">
      <Link href="/admin/messages" className="link">
        All messages
      </Link>
      <h1 className="mt-4 text-section">{message.name}</h1>
      <p className="text-muted">
        {message.company && `${message.company}, `}
        {formatDate(message.createdAt)} (Japan time), {message.locale === "ja" ? "Japanese" : "English"} page
      </p>
      <p className="mt-8 text-lg whitespace-pre-wrap" lang={message.locale}>
        {message.body}
      </p>
      <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2">
        <a href={`mailto:${message.email}`} className="button">
          Reply to {message.email}
        </a>
        {message.status !== "READ" && <ActionButton action={setMessageStatus} id={id} label={message.status === "NEW" ? "Mark as read" : "Move to the inbox"} extra={{ status: "READ" }} />}
        {message.status !== "ARCHIVED" && <ActionButton action={setMessageStatus} id={id} label="Archive" extra={{ status: "ARCHIVED" }} />}
        <ActionButton action={deleteMessage} id={id} label="Delete" confirm="Delete this message for good?" />
      </div>

      {message.deliveries.length > 0 && (
        <section className="mt-12 border-t border-line pt-6">
          <h2 className="text-2xl">Emails</h2>
          <dl className="mt-3 grid gap-3">
            {message.deliveries.map((delivery) => (
              <div key={delivery.id}>
                <dt className="inline">{kinds[delivery.kind]}: </dt>
                <dd className={`inline ${delivery.status === "FAILED" ? "text-danger" : ""}`}>
                  {results[delivery.status]}
                  {delivery.error && ` (${delivery.error})`}
                </dd>
              </div>
            ))}
          </dl>
          {unsent && <ActionButton action={resendEmails} id={id} label="Send the unsent emails again" />}
        </section>
      )}
    </div>
  );
}
