"use client";

import { Alert, Button, TextareaField, TextField } from "@ngc/ui";
import { useEffect, useRef, useState, type FormEvent } from "react";
import type en from "../../../messages/en.json";

const fields = ["name", "email", "subject", "message"] as const;
type FieldName = (typeof fields)[number];
type Problem = keyof typeof en.Contact.form.problems;

/**
 * Sends a message to the office. The page passes the texts in, so that the other public pages
 * do not have to carry them.
 */
export function EnquiryForm({ locale, texts }: { locale: string; texts: typeof en.Contact.form }) {
  const form = useRef<HTMLFormElement>(null);
  const sentTitle = useRef<HTMLHeadingElement>(null);
  const [badFields, setBadFields] = useState<FieldName[]>([]);
  const [problem, setProblem] = useState<Problem | null>(null);
  const [reference, setReference] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (badFields.length > 0) {
      form.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
    }
  }, [badFields]);
  useEffect(() => {
    if (reference) sentTitle.current?.focus();
  }, [reference]);

  async function submit(body: object): Promise<Problem | null> {
    try {
      const res = await fetch("/api/v1/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (res.status === 429) return "tooMany";
      const json = (await res.json()) as {
        data?: { reference: string };
        error?: { issues?: { path: string }[] };
      };
      if (res.ok && json.data) {
        setReference(json.data.reference);
        return null;
      }
      const paths = json.error?.issues?.map((issue) => issue.path) ?? [];
      const wrong = fields.filter((name) => paths.includes(name));
      setBadFields(wrong);
      return wrong.length > 0 ? "invalid" : "unavailable";
    } catch {
      return "unavailable";
    }
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const { elements } = event.currentTarget;
    const data = new FormData(event.currentTarget);
    const wrong = fields.filter((name) => {
      const input = elements.namedItem(name) as HTMLInputElement | HTMLTextAreaElement;
      return !input.validity.valid || !input.value.trim();
    });
    setBadFields(wrong);
    setProblem(wrong.length > 0 ? "invalid" : null);
    if (wrong.length > 0) return;
    setBusy(true);
    setProblem(await submit({ ...Object.fromEntries(data), language: locale }));
    setBusy(false);
  }

  if (reference) {
    return (
      <div className="rounded-card border border-border bg-soft p-6">
        <h3 ref={sentTitle} tabIndex={-1}>
          {texts.sentTitle}
        </h3>
        <p className="mt-3">{texts.sentReference}</p>
        <p className="mt-1 select-all text-2xl font-semibold text-heading">{reference}</p>
        <p className="mt-3 text-muted-foreground">{texts.sentBody}</p>
        <Button
          type="button"
          variant="secondary"
          className="mt-6"
          onClick={() => setReference(null)}
        >
          {texts.another}
        </Button>
      </div>
    );
  }

  const errorFor = (name: FieldName) => (badFields.includes(name) ? texts.errors[name] : undefined);

  return (
    <form ref={form} method="post" noValidate onSubmit={onSubmit} className="space-y-5">
      <div role="alert">{problem && <Alert tone="danger">{texts.problems[problem]}</Alert>}</div>
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField
          label={texts.name}
          name="name"
          autoComplete="name"
          maxLength={120}
          required
          error={errorFor("name")}
        />
        <TextField
          label={texts.email}
          hint={texts.emailHint}
          name="email"
          type="email"
          autoComplete="email"
          maxLength={200}
          required
          error={errorFor("email")}
        />
      </div>
      <TextField
        label={texts.subject}
        name="subject"
        maxLength={150}
        required
        error={errorFor("subject")}
      />
      <TextareaField
        label={texts.message}
        name="message"
        rows={7}
        maxLength={4000}
        required
        error={errorFor("message")}
      />
      {/* A trap for automatic form fillers. People, keyboards and screen readers skip it. */}
      <div hidden>
        <input name="homepage" tabIndex={-1} autoComplete="off" aria-hidden />
      </div>
      <p className="text-sm text-muted-foreground">{texts.privacy}</p>
      <Button type="submit" size="lg" disabled={busy} aria-busy={busy}>
        {texts.send}
      </Button>
    </form>
  );
}
