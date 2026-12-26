"use client";

import type { Bilingual } from "@ngc/contracts";
import { CheckboxField, TextareaField, TextField } from "@ngc/ui";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

const languages = [
  { lang: "bn", label: "বাংলা" },
  { lang: "en", label: "English" },
] as const;

const readText = (data: FormData, name: string) => {
  const value = data.get(name);
  return typeof value === "string" ? value.replace(/\r\n/g, "\n").trim() : "";
};
const readSplit = (data: FormData, name: string, separator: RegExp) =>
  readText(data, name)
    .split(separator)
    .map((part) => part.trim())
    .filter(Boolean);

export const readPair = (data: FormData, name: string) => ({
  bn: readText(data, `${name}.bn`),
  en: readText(data, `${name}.en`),
});
export const readTags = (data: FormData, name: string) => ({
  bn: readSplit(data, `${name}.bn`, /[,،\n]/),
  en: readSplit(data, `${name}.en`, /[,،\n]/),
});
export const readLines = (data: FormData, name: string) => readSplit(data, name, /\n/);
export const readOptional = (data: FormData, name: string) => readText(data, name) || null;

/** The fields that teachers and staff share. */
export function readPerson(data: FormData) {
  const position = readOptional(data, "position");
  return {
    name: readPair(data, "name"),
    place: readPair(data, "place"),
    hours: readPair(data, "hours"),
    email: readOptional(data, "email"),
    phone: readOptional(data, "phone"),
    position: position && Number(position),
    approved: data.has("approved"),
  };
}

type ErrorFor = (field: string) => string | undefined;

const errorFields = [
  "name",
  "role",
  "bio",
  "interests",
  "courses",
  "education",
  "publications",
  "scholarUrl",
  "orcidUrl",
  "researchGateUrl",
  "post",
  "responsibility",
  "help",
  "place",
  "hours",
  "email",
  "phone",
  "position",
  "approved",
] as const;

/** The message for a field such as `name.bn`. Both languages of a field share one message. */
export function usePersonErrors() {
  const t = useTranslations("AdminPeople");
  return (hasError: (field: string) => boolean): ErrorFor =>
    (field) => {
      const key = errorFields.find((name) => name === field.split(".")[0]);
      return key && hasError(field) ? t(`errors.${key}`) : undefined;
    };
}

/** The same field in Bangla and English, side by side. */
export function BilingualField({
  name,
  label,
  hint,
  value,
  maxLength,
  rows,
  required,
  errorFor,
}: {
  name: string;
  label: string;
  hint?: string;
  value: Bilingual | undefined;
  maxLength: number;
  /** Makes the field a text box with this many rows. */
  rows?: number;
  required?: boolean;
  errorFor: ErrorFor;
}) {
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      {languages.map(({ lang, label: language }) => {
        const props = {
          label: `${label} (${language})`,
          hint,
          name: `${name}.${lang}`,
          maxLength,
          required,
          defaultValue: value?.[lang],
          error: errorFor(`${name}.${lang}`),
        };
        return rows ? (
          <TextareaField key={lang} rows={rows} lang={lang} {...props} />
        ) : (
          <TextField key={lang} lang={lang} {...props} />
        );
      })}
    </div>
  );
}

export function FieldGroup({
  title,
  note,
  children,
}: {
  title: string;
  note?: string;
  children: ReactNode;
}) {
  return (
    <fieldset className="min-w-0 border-t border-border pt-6">
      {/* Floating puts the legend inside the box, under the line. */}
      <legend className="float-left mb-4 w-full font-display text-xl text-heading">{title}</legend>
      <div className="clear-both space-y-5">
        {note && <p className="text-muted-foreground">{note}</p>}
        {children}
      </div>
    </fieldset>
  );
}

type Shared = {
  place: Bilingual;
  hours: Bilingual;
  email: string | null;
  phone: string | null;
  position: number | null;
  approved: boolean;
};

export function ContactFields({ person, errorFor }: { person: Shared | null; errorFor: ErrorFor }) {
  const t = useTranslations("AdminPeople");
  return (
    <FieldGroup title={t("groups.contact")} note={t("groups.contactNote")}>
      {(["place", "hours"] as const).map((name) => (
        <BilingualField
          key={name}
          name={name}
          label={t(`fields.${name}`)}
          value={person?.[name]}
          maxLength={200}
          errorFor={errorFor}
        />
      ))}
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField
          label={t("fields.email")}
          name="email"
          type="email"
          maxLength={200}
          defaultValue={person?.email ?? undefined}
          error={errorFor("email")}
        />
        <TextField
          label={t("fields.phone")}
          hint={t("fields.phoneHint")}
          name="phone"
          type="tel"
          maxLength={30}
          defaultValue={person?.phone ?? undefined}
          error={errorFor("phone")}
        />
      </div>
    </FieldGroup>
  );
}

export function PublishingFields({
  person,
  errorFor,
  children,
}: {
  person: Shared | null;
  errorFor: ErrorFor;
  children?: ReactNode;
}) {
  const t = useTranslations("AdminPeople");
  return (
    <FieldGroup title={t("groups.publishing")}>
      <div className="sm:max-w-[16rem]">
        <TextField
          label={t("fields.position")}
          hint={t("fields.positionHint")}
          name="position"
          inputMode="numeric"
          maxLength={3}
          defaultValue={person?.position ?? undefined}
          error={errorFor("position")}
        />
      </div>
      {children}
      <CheckboxField
        label={t("fields.approved")}
        name="approved"
        defaultChecked={person?.approved ?? false}
        error={errorFor("approved")}
      />
    </FieldGroup>
  );
}
