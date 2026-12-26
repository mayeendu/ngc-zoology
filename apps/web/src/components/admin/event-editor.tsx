"use client";

import { EventInput, EventKind, ManagedEvent } from "@ngc/contracts";
import { CheckboxField, SelectField, TextareaField, TextField } from "@ngc/ui";
import { useLocale, useTranslations } from "next-intl";
import { ContentEditor } from "./content-editor";

type Field = "title" | "body" | "place" | "startsOn" | "startTime" | "endsOn" | "endTime";

function readForm(data: FormData) {
  return {
    language: data.get("language"),
    title: data.get("title"),
    body: String(data.get("body") ?? "").replace(/\r\n/g, "\n"),
    kind: data.get("kind"),
    place: data.get("place"),
    startsOn: data.get("startsOn"),
    startTime: data.get("startTime") || null,
    // One-day events need only the first date.
    endsOn: data.get("endsOn") || data.get("startsOn"),
    endTime: data.get("endTime") || null,
    cancelled: data.has("cancelled"),
  };
}

export function EventEditor({ initial }: { initial: ManagedEvent | null }) {
  const t = useTranslations("AdminEvents");
  const te = useTranslations("Events");
  const locale = useLocale();

  return (
    <ContentEditor<EventInput, ManagedEvent>
      section="events"
      initial={initial}
      inputSchema={EventInput}
      managedSchema={ManagedEvent}
      readForm={readForm}
      toUpdate={(event) => ({ event })}
    >
      {(event, hasError) => {
        const errorFor = (field: Field) => (hasError(field) ? t(`errors.${field}`) : undefined);
        return (
          <>
            <TextField
              label={t("fields.title")}
              name="title"
              maxLength={200}
              required
              defaultValue={event?.title}
              error={errorFor("title")}
            />
            <div className="grid gap-5 sm:grid-cols-2">
              <SelectField
                label={t("fields.kind")}
                name="kind"
                defaultValue={event?.kind ?? "seminar"}
              >
                {EventKind.options.map((kind) => (
                  <option key={kind} value={kind}>
                    {te(`kinds.${kind}`)}
                  </option>
                ))}
              </SelectField>
              <SelectField
                label={t("fields.language")}
                name="language"
                defaultValue={event?.language ?? locale}
              >
                <option value="bn">বাংলা</option>
                <option value="en">English</option>
              </SelectField>
              <TextField
                label={t("fields.startsOn")}
                name="startsOn"
                type="date"
                required
                defaultValue={event?.startsOn}
                error={errorFor("startsOn")}
              />
              <TextField
                label={t("fields.startTime")}
                name="startTime"
                type="time"
                defaultValue={event?.startTime ?? undefined}
                error={errorFor("startTime")}
              />
              <TextField
                label={t("fields.endsOn")}
                hint={t("fields.endsOnHint")}
                name="endsOn"
                type="date"
                defaultValue={event && event.endsOn !== event.startsOn ? event.endsOn : undefined}
                // An empty last day follows the first day, so one mark is enough.
                error={hasError("startsOn") ? undefined : errorFor("endsOn")}
              />
              <TextField
                label={t("fields.endTime")}
                name="endTime"
                type="time"
                defaultValue={event?.endTime ?? undefined}
                error={errorFor("endTime")}
              />
            </div>
            <TextField
              label={t("fields.place")}
              hint={t("fields.placeHint")}
              name="place"
              maxLength={200}
              required
              defaultValue={event?.place}
              error={errorFor("place")}
            />
            <TextareaField
              label={t("fields.body")}
              hint={t("fields.bodyHint")}
              name="body"
              rows={10}
              maxLength={20_000}
              required
              defaultValue={event?.body}
              error={errorFor("body")}
            />
            <CheckboxField
              label={t("fields.cancelled")}
              name="cancelled"
              defaultChecked={event?.cancelled ?? false}
            />
          </>
        );
      }}
    </ContentEditor>
  );
}
