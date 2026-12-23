"use client";

import { useLocale, useTranslations } from "next-intl";
import { useActionState, useEffect, useRef, useState } from "react";
import { Link } from "@/i18n/navigation";
import { type ContactState, sendContactMessage } from "@/lib/contact/action";
import type { ContactField } from "@/lib/contact/schema";

const idle: ContactState = { status: "idle" };

const inputs: { name: ContactField; type?: "text" | "email"; autoComplete?: string; required: boolean }[] = [
  { name: "name", type: "text", autoComplete: "name", required: true },
  { name: "email", type: "email", autoComplete: "email", required: true },
  { name: "company", type: "text", autoComplete: "organization", required: false },
  { name: "body", required: true },
];

export function ContactForm() {
  // A new key gives an empty form after "send another message".
  const [round, setRound] = useState(0);
  return <FormRound key={round} onAgain={() => setRound(round + 1)} />;
}

function FormRound({ onAgain }: { onAgain: () => void }) {
  const t = useTranslations("contact");
  const locale = useLocale();
  const [state, action, pending] = useActionState(sendContactMessage, idle);
  const elapsed = useRef<HTMLInputElement>(null);
  const opened = useRef(0);
  const result = useRef<HTMLDivElement>(null);

  useEffect(() => {
    opened.current = Date.now();
  }, []);

  // Move focus to the outcome, so keyboard and screen reader users notice it.
  useEffect(() => {
    if (state.status !== "idle") result.current?.focus();
  }, [state]);

  if (state.status === "success") {
    return (
      <div ref={result} tabIndex={-1} role="status" className="border-t-2 border-accent pt-6 outline-none">
        <h2 className="text-2xl">{t("successTitle")}</h2>
        <p className="mt-3">{t("successText", { email: state.email })}</p>
        <button type="button" onClick={onAgain} className="link mt-4 min-h-11 cursor-pointer">
          {t("again")}
        </button>
      </div>
    );
  }

  const failed = state.status === "error" ? state : undefined;

  return (
    <form
      action={action}
      noValidate
      onSubmit={() => {
        if (elapsed.current) elapsed.current.value = String(Date.now() - opened.current);
      }}
      className="grid gap-6"
    >
      {failed && (
        <div ref={result} tabIndex={-1} role="alert" className="border-l-4 border-danger py-1 pl-4 text-danger outline-none">
          {t(`errors.${failed.reason}`)}
        </div>
      )}
      {inputs.map((input) => {
        const error = failed?.fields[input.name];
        const shared = {
          id: `contact-${input.name}`,
          name: input.name,
          required: input.required,
          defaultValue: failed?.values[input.name] ?? "",
          "aria-invalid": error ? true : undefined,
          "aria-describedby": error ? `contact-${input.name}-error` : undefined,
          className: "field",
        };
        return (
          <div key={input.name}>
            <label htmlFor={shared.id} className="mb-1.5 block font-bold">
              {t(input.name)}
              {!input.required && <span className="ml-2 text-sm font-normal text-muted">({t("optional")})</span>}
            </label>
            {input.type ? (
              <input {...shared} type={input.type} autoComplete={input.autoComplete} />
            ) : (
              <textarea {...shared} rows={7} />
            )}
            {error && (
              <p id={`contact-${input.name}-error`} className="mt-1.5 text-sm text-danger">
                {t(`errors.${error}`)}
              </p>
            )}
          </div>
        );
      })}

      {/* Hidden from people. Automated senders fill it in. */}
      <div aria-hidden className="absolute -left-[9999px]">
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <input ref={elapsed} type="hidden" name="elapsed" defaultValue="" />
      <input type="hidden" name="locale" value={locale} />

      <p className="text-sm text-muted">
        {t.rich("privacy", {
          link: (chunks) => (
            <Link href="/privacy" className="link">
              {chunks}
            </Link>
          ),
        })}
      </p>
      <button type="submit" disabled={pending} className="button cursor-pointer justify-self-start">
        {pending ? t("sending") : t("send")}
      </button>
    </form>
  );
}
