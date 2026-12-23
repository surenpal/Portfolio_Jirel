import Link from "next/link";
import type { ContactMessage, EmailDelivery } from "@/generated/prisma/client";

const date = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Tokyo" });
export const formatDate = (value: Date) => date.format(value);

export function MessageList({ messages }: { messages: (ContactMessage & { deliveries: EmailDelivery[] })[] }) {
  if (messages.length === 0) return <p className="text-muted">No messages here.</p>;
  return (
    <ul className="border-b border-line">
      {messages.map((message) => (
        <li key={message.id}>
          <Link href={`/admin/messages/${message.id}`} className="grid gap-x-6 border-t border-line py-4 hover:text-accent md:grid-cols-[14rem_1fr_auto]">
            <span className={message.status === "NEW" ? "font-bold" : ""}>
              {message.name}
              {message.status === "NEW" && " (new)"}
            </span>
            <span className="truncate text-muted">{message.body}</span>
            <span className="text-sm text-muted">
              {message.deliveries.some((delivery) => delivery.status === "FAILED") && <span className="mr-3 text-danger">Email failed</span>}
              {formatDate(message.createdAt)}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
