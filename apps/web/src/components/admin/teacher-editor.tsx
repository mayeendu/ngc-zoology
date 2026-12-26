"use client";

import { Designation, designationLabels, ManagedTeacher, TeacherInput } from "@ngc/contracts";
import { CheckboxField, SelectField, TextareaField, TextField } from "@ngc/ui";
import { useLocale, useTranslations } from "next-intl";
import type { AppLocale } from "@/i18n/routing";
import { ContentEditor } from "./content-editor";
import {
  BilingualField,
  ContactFields,
  FieldGroup,
  PublishingFields,
  readLines,
  readOptional,
  readPair,
  readPerson,
  readTags,
  usePersonErrors,
} from "./person-fields";

const lineFields = [
  { name: "courses", rows: 4 },
  { name: "education", rows: 4 },
  { name: "publications", rows: 8 },
] as const;

const linkFields = ["scholarUrl", "orcidUrl", "researchGateUrl"] as const;

const readForm = (data: FormData) => ({
  ...readPerson(data),
  designation: data.get("designation"),
  role: readPair(data, "role"),
  bio: readPair(data, "bio"),
  interests: readTags(data, "interests"),
  courses: readLines(data, "courses"),
  education: readLines(data, "education"),
  publications: readLines(data, "publications"),
  scholarUrl: readOptional(data, "scholarUrl"),
  orcidUrl: readOptional(data, "orcidUrl"),
  researchGateUrl: readOptional(data, "researchGateUrl"),
  featured: data.has("featured"),
});

export function TeacherEditor({ initial }: { initial: ManagedTeacher | null }) {
  const t = useTranslations("AdminPeople");
  const locale = useLocale();
  const errors = usePersonErrors();

  return (
    <ContentEditor<TeacherInput, ManagedTeacher>
      section="teachers"
      initial={initial}
      inputSchema={TeacherInput}
      managedSchema={ManagedTeacher}
      readForm={readForm}
      toUpdate={(person) => ({ person })}
    >
      {(teacher, hasError) => {
        const errorFor = errors(hasError);
        const interests = teacher && {
          bn: teacher.interests.bn.join(", "),
          en: teacher.interests.en.join(", "),
        };
        return (
          <>
            <BilingualField
              name="name"
              label={t("fields.name")}
              value={teacher?.name}
              maxLength={120}
              required
              errorFor={errorFor}
            />
            <SelectField
              label={t("fields.designation")}
              name="designation"
              defaultValue={teacher?.designation ?? "lecturer"}
            >
              {Designation.options.map((designation) => (
                <option key={designation} value={designation}>
                  {designation === "other"
                    ? t("otherDesignation")
                    : designationLabels[locale as AppLocale][designation]}
                </option>
              ))}
            </SelectField>
            <BilingualField
              name="role"
              label={t("fields.role")}
              hint={t("fields.roleHint")}
              value={teacher?.role}
              maxLength={120}
              errorFor={errorFor}
            />

            <FieldGroup title={t("groups.about")} note={t("groups.aboutNote")}>
              <BilingualField
                name="bio"
                label={t("fields.bio")}
                hint={t("fields.bioHint")}
                value={teacher?.bio}
                maxLength={3000}
                rows={8}
                errorFor={errorFor}
              />
              <BilingualField
                name="interests"
                label={t("fields.interests")}
                hint={t("fields.interestsHint")}
                value={interests ?? undefined}
                maxLength={400}
                errorFor={errorFor}
              />
            </FieldGroup>

            <FieldGroup title={t("groups.work")} note={t("groups.workNote")}>
              {lineFields.map(({ name, rows }) => (
                <TextareaField
                  key={name}
                  label={t(`fields.${name}`)}
                  hint={t(`fields.${name}Hint`)}
                  name={name}
                  rows={rows}
                  defaultValue={teacher?.[name].join("\n")}
                  error={errorFor(name)}
                />
              ))}
              {linkFields.map((name) => (
                <TextField
                  key={name}
                  label={t(`fields.${name}`)}
                  name={name}
                  type="url"
                  maxLength={300}
                  defaultValue={teacher?.[name] ?? undefined}
                  error={errorFor(name)}
                />
              ))}
            </FieldGroup>

            <ContactFields person={teacher} errorFor={errorFor} />
            <PublishingFields person={teacher} errorFor={errorFor}>
              <CheckboxField
                label={t("fields.featured")}
                name="featured"
                defaultChecked={teacher?.featured ?? false}
              />
            </PublishingFields>
          </>
        );
      }}
    </ContentEditor>
  );
}
