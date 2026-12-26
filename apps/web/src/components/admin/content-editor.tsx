"use client";

import type { ContentStatus, ContentStatusChange } from "@ngc/contracts";
import { Alert, Badge, Button, ConfirmDialog, useToast } from "@ngc/ui";
import { useTranslations } from "next-intl";
import { useRef, useState, type FormEvent, type ReactNode } from "react";
import type { z } from "zod";
import { Link, useRouter } from "@/i18n/navigation";
import type { ContentSection } from "@/lib/content";
import { parseForm, send, useSaving } from "./use-saving";

type Status = ContentStatusChange["to"];
type Item = { id: string; slug: string; status: ContentStatus; updatedAt: string };

/** Both values come from the same schema, so equal texts and lists look the same as JSON. */
const isChanged = <T extends object>(input: T, saved: T) =>
  (Object.keys(input) as (keyof T)[]).some(
    (key) => JSON.stringify(input[key]) !== JSON.stringify(saved[key]),
  );

function ConfirmStatus({
  to,
  disabled,
  onConfirm,
}: {
  to: "published" | "archived" | "draft";
  disabled: boolean;
  onConfirm: () => void;
}) {
  const t = useTranslations("AdminContent");
  return (
    <ConfirmDialog
      trigger={
        <Button
          type="button"
          variant={to === "published" ? "primary" : "secondary"}
          disabled={disabled}
        >
          {t(`actions.${to}`)}
        </Button>
      }
      title={t(`confirm.${to}.title`)}
      description={t(`confirm.${to}.body`)}
      confirmLabel={t(`actions.${to}`)}
      cancelLabel={t("cancel")}
      destructive={to === "draft"}
      onConfirm={onConfirm}
    />
  );
}

type Props<Input extends object, Managed extends Input & Item> = {
  /** The part of the address, used by the API, the admin pages and the public pages. */
  section: ContentSection;
  initial: Managed | null;
  inputSchema: z.ZodType<Input>;
  managedSchema: z.ZodType<Managed>;
  readForm: (data: FormData) => unknown;
  /** The request body for saving changes, without `updatedAt`. */
  toUpdate: (input: Input, data: FormData) => object;
  canArchive?: boolean;
  /** Where visitors read it, if it has no page of its own. */
  publicPath?: (item: Managed) => string;
  /** The form fields. `hasError` says which ones to mark. */
  children: (item: Managed | null, hasError: (field: string) => boolean) => ReactNode;
};

/** Saves content and moves it through draft, review and published. The fields are up to the page. */
export function ContentEditor<Input extends object, Managed extends Input & Item>({
  section,
  initial,
  inputSchema,
  managedSchema,
  readForm,
  toUpdate,
  canArchive = false,
  publicPath = (item) => `/${section}/${item.slug}`,
  children,
}: Props<Input, Managed>) {
  const t = useTranslations("AdminContent");
  const router = useRouter();
  const toast = useToast();
  const form = useRef<HTMLFormElement>(null);
  const [item, setItem] = useState(initial);
  const { busy, problem, save, hasError } = useSaving(form);

  const status = item?.status ?? "draft";
  const locked = status === "archived";

  /** Saves the form, then moves the content to another state if one is given. */
  const run = (to?: Status) =>
    save(async () => {
      if (!form.current) return;
      let current = item;
      if (!locked) {
        const data = new FormData(form.current);
        const input = parseForm(inputSchema, readForm(data));
        if (!current) {
          current = await send("POST", section, input, managedSchema);
        } else if (isChanged<Input>(input, current)) {
          const body = { ...toUpdate(input, data), updatedAt: current.updatedAt };
          current = await send("PUT", `${section}/${current.id}`, body, managedSchema);
        }
        setItem(current);
      }
      if (to && current) {
        const body = { to, updatedAt: current.updatedAt };
        current = await send("POST", `${section}/${current.id}/status`, body, managedSchema);
        setItem(current);
      }
      toast({ title: t(to ? `done.${to}` : "done.saved") });
      if (!initial && current) router.replace(`/dashboard/admin/${section}/${current.id}`);
      else router.refresh();
    });

  return (
    <form
      ref={form}
      method="post"
      noValidate
      className="mt-6 space-y-6"
      onSubmit={(event: FormEvent) => {
        event.preventDefault();
        void run();
      }}
    >
      <div className="flex flex-wrap items-center gap-4">
        <Badge variant={status === "published" ? "new" : "neutral"}>
          {t(`statuses.${status}`)}
        </Badge>
        {item && (status === "published" || status === "archived") && (
          <Link href={publicPath(item)} className="inline-flex min-h-11 items-center">
            {t("viewPublic")}
          </Link>
        )}
      </div>

      <div role="alert">{problem && <Alert tone="danger">{t(`problems.${problem}`)}</Alert>}</div>
      {locked && <Alert>{t("lockedNote")}</Alert>}

      <fieldset disabled={locked} className="space-y-5">
        <legend className="sr-only">{t("formLabel")}</legend>
        {children(item, hasError)}
      </fieldset>

      <div className="flex flex-wrap gap-3 border-t border-border pt-6">
        {status === "in_review" && (
          <ConfirmStatus to="published" disabled={busy} onConfirm={() => void run("published")} />
        )}
        {!locked && (
          <Button
            type="submit"
            variant={status === "published" ? "primary" : "secondary"}
            disabled={busy}
            aria-busy={busy}
          >
            {t(status === "published" ? "actions.saveChanges" : "actions.save")}
          </Button>
        )}
        {status === "draft" && (
          <Button type="button" disabled={busy} onClick={() => void run("in_review")}>
            {t("actions.in_review")}
          </Button>
        )}
        {status === "published" && canArchive && (
          <ConfirmStatus to="archived" disabled={busy} onConfirm={() => void run("archived")} />
        )}
        {status === "published" && (
          <ConfirmStatus to="draft" disabled={busy} onConfirm={() => void run("draft")} />
        )}
        {(status === "in_review" || locked) && (
          <Button
            type="button"
            variant="secondary"
            disabled={busy}
            onClick={() => void run("draft")}
          >
            {t("actions.backToDraft")}
          </Button>
        )}
      </div>
    </form>
  );
}
