"use client";

import { CORRECTION_NOTE_MAX, ManagedNotice, NoticeCategory, NoticeInput } from "@ngc/contracts";
import { CheckboxField, SelectField, TextareaField, TextField } from "@ngc/ui";
import { useLocale, useTranslations } from "next-intl";
import { ContentEditor } from "./content-editor";

type Field = "title" | "body" | "issuedBy" | "deadline" | "correctionNote";

function readForm(data: FormData) {
  return {
    language: data.get("language"),
    title: data.get("title"),
    body: String(data.get("body") ?? "").replace(/\r\n/g, "\n"),
    category: data.get("category"),
    issuedBy: data.get("issuedBy"),
    effectiveOn: data.get("effectiveOn") || null,
    deadline: data.get("deadline") || null,
    urgent: data.has("urgent"),
    pinned: data.has("pinned"),
  };
}

export function NoticeEditor({ initial }: { initial: ManagedNotice | null }) {
  const t = useTranslations("AdminNotices");
  const tn = useTranslations("Notices");
  const locale = useLocale();

  return (
    <ContentEditor<NoticeInput, ManagedNotice>
      section="notices"
      initial={initial}
      inputSchema={NoticeInput}
      managedSchema={ManagedNotice}
      readForm={readForm}
      toUpdate={(notice, data) => {
        const note = data.get("correctionNote");
        return note ? { notice, correctionNote: note } : { notice };
      }}
      canArchive
    >
      {(notice, hasError) => {
        const errorFor = (field: Field) => (hasError(field) ? t(`errors.${field}`) : undefined);
        return (
          <>
            <TextField
              label={t("fields.title")}
              name="title"
              maxLength={200}
              required
              defaultValue={notice?.title}
              error={errorFor("title")}
            />
            <TextareaField
              label={t("fields.body")}
              hint={t("fields.bodyHint")}
              name="body"
              rows={12}
              maxLength={20_000}
              required
              defaultValue={notice?.body}
              error={errorFor("body")}
            />
            <div className="grid gap-5 sm:grid-cols-2">
              <SelectField
                label={t("fields.language")}
                name="language"
                defaultValue={notice?.language ?? locale}
              >
                <option value="bn">বাংলা</option>
                <option value="en">English</option>
              </SelectField>
              <SelectField
                label={t("fields.category")}
                name="category"
                defaultValue={notice?.category ?? "general"}
              >
                {NoticeCategory.options.map((category) => (
                  <option key={category} value={category}>
                    {tn(`categories.${category}`)}
                  </option>
                ))}
              </SelectField>
              <TextField
                label={t("fields.effectiveOn")}
                name="effectiveOn"
                type="date"
                defaultValue={notice?.effectiveOn ?? undefined}
              />
              <TextField
                label={t("fields.deadline")}
                hint={t("fields.deadlineHint")}
                name="deadline"
                type="date"
                defaultValue={notice?.deadline ?? undefined}
                error={errorFor("deadline")}
              />
            </div>
            <TextField
              label={t("fields.issuedBy")}
              hint={t("fields.issuedByHint")}
              name="issuedBy"
              maxLength={120}
              required
              defaultValue={notice?.issuedBy}
              error={errorFor("issuedBy")}
            />
            <CheckboxField
              label={t("fields.urgent")}
              name="urgent"
              defaultChecked={notice?.urgent ?? false}
            />
            <CheckboxField
              label={t("fields.pinned")}
              name="pinned"
              defaultChecked={notice?.pinned ?? false}
            />
            {notice?.status === "published" && (
              <TextField
                key={notice.revision}
                label={t("fields.correctionNote")}
                hint={t("fields.correctionNoteHint")}
                name="correctionNote"
                maxLength={CORRECTION_NOTE_MAX}
                error={errorFor("correctionNote")}
              />
            )}
          </>
        );
      }}
    </ContentEditor>
  );
}
