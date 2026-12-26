"use client";

import { type Assignee, type EnquiryStatus, ManagedEnquiry } from "@ngc/contracts";
import { Alert, Button, SelectField, TextareaField, useToast } from "@ngc/ui";
import { useTranslations } from "next-intl";
import { useRef, useState } from "react";
import { useRouter } from "@/i18n/navigation";
import { send, useSaving } from "./use-saving";

/** Who answers an enquiry, what the answer was, and whether it is finished. */
export function EnquiryEditor({
  initial,
  assignees,
}: {
  initial: ManagedEnquiry;
  assignees: Assignee[];
}) {
  const t = useTranslations("AdminContact");
  const shared = useTranslations("AdminContent");
  const router = useRouter();
  const toast = useToast();
  const form = useRef<HTMLFormElement>(null);
  const [enquiry, setEnquiry] = useState(initial);
  const { busy, problem, save, hasError } = useSaving(form);
  const isOpen = enquiry.status === "open";

  const run = (status: EnquiryStatus) =>
    save(async () => {
      if (!form.current) return;
      const data = new FormData(form.current);
      const body = {
        assigneeId: data.get("assigneeId") || null,
        response: data.get("response"),
        status,
        updatedAt: enquiry.updatedAt,
      };
      setEnquiry(await send("PUT", `enquiries/${enquiry.id}`, body, ManagedEnquiry));
      toast({
        title:
          status === enquiry.status
            ? shared("done.saved")
            : t(status === "closed" ? "closedDone" : "reopenedDone"),
      });
      router.refresh();
    });

  return (
    <form
      ref={form}
      method="post"
      noValidate
      className="space-y-5"
      onSubmit={(event) => {
        event.preventDefault();
        void run(enquiry.status);
      }}
    >
      <div role="alert">
        {problem && <Alert tone="danger">{shared(`problems.${problem}`)}</Alert>}
      </div>
      <SelectField
        label={t("assignee")}
        name="assigneeId"
        defaultValue={enquiry.assigneeId ?? ""}
        error={hasError("assigneeId") ? t("errors.assignee") : undefined}
      >
        <option value="">{t("nobody")}</option>
        {assignees.map(({ id, name }) => (
          <option key={id} value={id}>
            {name}
          </option>
        ))}
        {enquiry.assigneeId && !assignees.some(({ id }) => id === enquiry.assigneeId) && (
          <option value={enquiry.assigneeId}>{t("formerAdmin")}</option>
        )}
      </SelectField>
      <TextareaField
        label={t("response")}
        hint={t("responseHint")}
        name="response"
        rows={6}
        maxLength={4000}
        defaultValue={enquiry.response}
        error={hasError("response") ? t("errors.response") : undefined}
      />
      <div className="flex flex-wrap gap-3">
        <Button type="submit" variant="secondary" disabled={busy} aria-busy={busy}>
          {shared("actions.save")}
        </Button>
        <Button
          type="button"
          variant={isOpen ? "primary" : "secondary"}
          disabled={busy}
          onClick={() => void run(isOpen ? "closed" : "open")}
        >
          {t(isOpen ? "close" : "reopen")}
        </Button>
      </div>
    </form>
  );
}
