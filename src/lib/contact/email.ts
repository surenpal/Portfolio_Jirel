import "server-only";
import { createTranslator } from "next-intl";
import { createTransport, type SendMailOptions } from "nodemailer";
import type { DeliveryKind } from "@/generated/prisma/enums";
import { routing } from "@/i18n/routing";
import en from "../../../messages/en.json";
import ja from "../../../messages/ja.json";
import { getProfile } from "../content";
import { db } from "../db";
import { env, siteUrl } from "../env";

const messages = { ja, en };

function transport() {
  if (!env.SMTP_HOST) throw new Error("Email is not configured: SMTP_HOST is empty");
  return createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    secure: env.SMTP_PORT === 465,
    auth: env.SMTP_USER ? { user: env.SMTP_USER, pass: env.SMTP_PASSWORD } : undefined,
    connectionTimeout: 10_000,
    socketTimeout: 15_000,
  });
}

type StoredMessage = { id: string; name: string; email: string; company: string; body: string; locale: string };

async function compose(kind: DeliveryKind, message: StoredMessage): Promise<SendMailOptions> {
  const profile = await getProfile();
  const ownerAddress = env.CONTACT_NOTIFY_EMAIL ?? profile.email;
  const senderAddress = env.MAIL_FROM ?? env.SMTP_USER ?? ownerAddress;

  if (kind === "OWNER_NOTICE") {
    return {
      from: { name: "Portfolio", address: senderAddress },
      to: ownerAddress,
      replyTo: { name: message.name, address: message.email },
      subject: `New message from ${message.name}`,
      text: [
        `Name: ${message.name}`,
        `Email: ${message.email}`,
        ...(message.company ? [`Company: ${message.company}`] : []),
        `Language: ${message.locale}`,
        "",
        message.body,
        "",
        `${siteUrl}/admin/messages/${message.id}`,
      ].join("\n"),
    };
  }

  const locale = message.locale === "en" ? "en" : routing.defaultLocale;
  const t = createTranslator({ locale, messages: messages[locale], namespace: "email" });
  const owner = profile.name[locale];
  // The visitor's own text is left out. Otherwise the form could be used to
  // send any text to any address.
  return {
    from: { name: owner, address: senderAddress },
    to: message.email,
    replyTo: ownerAddress,
    subject: t("subject", { owner }),
    text: [t("greeting", { name: message.name }), "", t("body"), "", t("ignore"), "", owner, `${siteUrl}/${locale}`].join("\n"),
  };
}

/** Sends the emails of one message that have not gone out yet, and records each result. */
export async function deliverEmails(messageId: string): Promise<void> {
  const message = await db().contactMessage.findUnique({
    where: { id: messageId },
    include: { deliveries: { where: { status: { not: "SENT" } } } },
  });
  if (!message) return;

  await Promise.all(
    message.deliveries.map(async (delivery) => {
      try {
        await transport().sendMail(await compose(delivery.kind, message));
        await db().emailDelivery.update({
          where: { id: delivery.id },
          data: { status: "SENT", sentAt: new Date(), error: "", attempts: { increment: 1 } },
        });
      } catch (cause) {
        const error = cause instanceof Error ? cause.message : String(cause);
        console.error(JSON.stringify({ event: "email_failed", messageId, kind: delivery.kind, error }));
        await db().emailDelivery.update({
          where: { id: delivery.id },
          data: { status: "FAILED", error: error.slice(0, 500), attempts: { increment: 1 } },
        });
      }
    }),
  );
}
