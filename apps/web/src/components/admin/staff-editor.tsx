"use client";

import { ManagedStaff, StaffInput } from "@ngc/contracts";
import { useTranslations } from "next-intl";
import { ContentEditor } from "./content-editor";
import {
  BilingualField,
  ContactFields,
  PublishingFields,
  readPair,
  readPerson,
  usePersonErrors,
} from "./person-fields";

const readForm = (data: FormData) => ({
  ...readPerson(data),
  post: readPair(data, "post"),
  responsibility: readPair(data, "responsibility"),
  help: readPair(data, "help"),
});

export function StaffEditor({ initial }: { initial: ManagedStaff | null }) {
  const t = useTranslations("AdminPeople");
  const errors = usePersonErrors();

  return (
    <ContentEditor<StaffInput, ManagedStaff>
      section="staff"
      initial={initial}
      inputSchema={StaffInput}
      managedSchema={ManagedStaff}
      readForm={readForm}
      toUpdate={(person) => ({ person })}
      publicPath={(person) => `/staff#${person.slug}`}
    >
      {(person, hasError) => {
        const errorFor = errors(hasError);
        return (
          <>
            <BilingualField
              name="name"
              label={t("fields.name")}
              value={person?.name}
              maxLength={120}
              required
              errorFor={errorFor}
            />
            <p className="text-muted-foreground">{t("groups.aboutNote")}</p>
            <BilingualField
              name="post"
              label={t("fields.post")}
              value={person?.post}
              maxLength={120}
              errorFor={errorFor}
            />
            <BilingualField
              name="responsibility"
              label={t("fields.responsibility")}
              hint={t("fields.responsibilityHint")}
              value={person?.responsibility}
              maxLength={200}
              errorFor={errorFor}
            />
            <BilingualField
              name="help"
              label={t("fields.help")}
              hint={t("fields.helpHint")}
              value={person?.help}
              maxLength={600}
              rows={3}
              errorFor={errorFor}
            />
            <ContactFields person={person} errorFor={errorFor} />
            <PublishingFields person={person} errorFor={errorFor} />
          </>
        );
      }}
    </ContentEditor>
  );
}
