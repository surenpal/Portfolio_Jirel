import { appendFileSync, mkdirSync, rmSync } from "node:fs";
import { SMTPServer } from "smtp-server";
import { MAIL_FILE, SMTP_PORT } from "./environment";

/** A local mail server. It writes every email to a file and refuses addresses that start with "bounce". */
export default async function globalSetup() {
  mkdirSync("test-results", { recursive: true });
  rmSync(MAIL_FILE, { force: true });

  const server = new SMTPServer({
    authOptional: true,
    disabledCommands: ["STARTTLS"],
    onRcptTo(address, _session, callback) {
      callback(address.address.startsWith("bounce") ? new Error("Mailbox does not exist") : null);
    },
    onData(stream, session, callback) {
      const chunks: Buffer[] = [];
      stream.on("data", (chunk: Buffer) => chunks.push(chunk));
      stream.on("end", () => {
        const to = session.envelope.rcptTo.map((recipient) => recipient.address);
        appendFileSync(MAIL_FILE, `${JSON.stringify({ to, raw: Buffer.concat(chunks).toString("utf8") })}\n`);
        callback();
      });
    },
  });
  await new Promise<void>((resolve) => server.listen(SMTP_PORT, resolve));
  return () => new Promise<void>((resolve) => server.close(() => resolve()));
}
