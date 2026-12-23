"use client";

import { type FormEvent, type ReactNode, useState, useTransition } from "react";
import { useFormStatus } from "react-dom";
import { type FormState, idleForm } from "@/lib/admin/form";

type Action = (state: FormState, form: FormData) => Promise<FormState>;

export type FieldSpec = {
  name: string;
  label: string;
  hint?: string;
} & (
  | { kind: "text" | "email" | "number" | "url"; value: string | number }
  | { kind: "area"; value: string; rows?: number }
  | { kind: "check"; value: boolean }
  | { kind: "file" }
  | { kind: "select"; value: string; options: { value: string; label: string }[] }
);

function Control({ spec, error, id }: { spec: FieldSpec; error?: string; id: string }) {
  const described = [error && `${id}-error`, spec.hint && `${id}-hint`].filter(Boolean).join(" ") || undefined;
  const shared = { id, name: spec.name, "aria-invalid": error ? true : undefined, "aria-describedby": described };
  switch (spec.kind) {
    case "area":
      return <textarea {...shared} rows={spec.rows ?? 4} defaultValue={spec.value} className="field" />;
    case "select":
      return (
        <select {...shared} defaultValue={spec.value} className="field">
          {spec.options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      );
    case "file":
      return <input {...shared} type="file" accept="image/png,image/jpeg,image/webp,image/avif" className="field" />;
    case "check":
      return <input {...shared} type="checkbox" defaultChecked={spec.value} className="size-5 accent-accent" />;
    default:
      return <input {...shared} type={spec.kind === "url" ? "text" : spec.kind} inputMode={spec.kind === "url" ? "url" : undefined} defaultValue={spec.value} className="field" />;
  }
}

/** A form that keeps what was typed when the server rejects it. */
export function AdminForm({
  action,
  fields,
  id = "",
  submit = "Save",
  resetOnSave = false,
  children,
}: {
  action: Action;
  fields: FieldSpec[];
  /** Id of the record to change. Empty creates a new one. */
  id?: string;
  submit?: string;
  resetOnSave?: boolean;
  children?: ReactNode;
}) {
  const [state, setState] = useState<FormState>(idleForm);
  const [pending, startTransition] = useTransition();

  // Submitting by hand keeps the typed values. A form action would clear them.
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const element = event.currentTarget;
    const form = new FormData(element);
    startTransition(async () => {
      const next = await action(idleForm, form);
      setState(next);
      if (next.status === "saved" && resetOnSave) element.reset();
    });
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      className="grid gap-5"
    >
      <input type="hidden" name="id" value={id} />
      <div className="grid gap-5 md:grid-cols-2">
        {fields.map((spec) => {
          const fieldId = `${id || "new"}-${spec.name}`;
          const error = state.fields?.[spec.name];
          const note = (
            <>
              {error && (
                <p id={`${fieldId}-error`} className="mt-1 text-sm text-danger">
                  {error}
                </p>
              )}
              {spec.hint && (
                <p id={`${fieldId}-hint`} className="mt-1 text-sm text-muted">
                  {spec.hint}
                </p>
              )}
            </>
          );
          return spec.kind === "check" ? (
            <div key={spec.name}>
              <label htmlFor={fieldId} className="flex min-h-11 items-center gap-3">
                <Control spec={spec} error={error} id={fieldId} />
                {spec.label}
              </label>
              {note}
            </div>
          ) : (
            <div key={spec.name}>
              <label htmlFor={fieldId} className="mb-1 block text-sm font-bold">
                {spec.label}
              </label>
              <Control spec={spec} error={error} id={fieldId} />
              {note}
            </div>
          );
        })}
      </div>
      {children}
      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" disabled={pending} className="button cursor-pointer">
          {pending ? "Saving…" : submit}
        </button>
        <p role="status" className={state.status === "error" ? "text-danger" : "text-accent"}>
          {!pending && state.message}
        </p>
      </div>
    </form>
  );
}

function PendingButton({ label, danger }: { label: string; danger: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className={`min-h-11 cursor-pointer underline underline-offset-4 ${danger ? "text-danger" : "text-accent"}`}>
      {pending ? "Working…" : label}
    </button>
  );
}

/** One button that runs an action on a record. With `confirm`, it asks in the page first. */
export function ActionButton({
  action,
  id,
  label,
  confirm,
  extra = {},
}: {
  action: (form: FormData) => Promise<void>;
  id: string;
  label: string;
  confirm?: string;
  extra?: Record<string, string>;
}) {
  const [asking, setAsking] = useState(false);
  if (confirm && !asking) {
    return (
      <button type="button" onClick={() => setAsking(true)} className="min-h-11 cursor-pointer text-danger underline underline-offset-4">
        {label}
      </button>
    );
  }
  return (
    <form action={action} className="flex flex-wrap items-center gap-x-4">
      <input type="hidden" name="id" value={id} />
      {Object.entries(extra).map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}
      {confirm && <span role="alert">{confirm}</span>}
      <PendingButton label={confirm ? "Yes, delete" : label} danger={confirm !== undefined} />
      {confirm && (
        <button type="button" onClick={() => setAsking(false)} className="min-h-11 cursor-pointer underline underline-offset-4">
          Cancel
        </button>
      )}
    </form>
  );
}
