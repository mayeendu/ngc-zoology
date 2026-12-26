"use client";

import { ManagedOffice, OfficeDetails } from "@ngc/contracts";
import { Alert, Button, TextField, useToast } from "@ngc/ui";
import { useTranslations } from "next-intl";
import { useRef, useState } from "react";
import { useRouter } from "@/i18n/navigation";
import { BilingualField, readOptional, readPair } from "./person-fields";
import { parseForm, send, useSaving } from "./use-saving";

const readForm = (data: FormData) => ({
  address: readPair(data, "address"),
  directions: readPair(data, "directions"),
  hours: readPair(data, "hours"),
  email: readOptional(data, "email"),
  phone: readOptional(data, "phone"),
  mapUrl: readOptional(data, "mapUrl"),
});

/** The office details on the Contact page. There is no draft: saving puts them on the website. */
export function OfficeEditor({ initial }: { initial: ManagedOffice }) {
  const t = useTranslations("AdminContact");
  const shared = useTranslations("AdminContent");
  const router = useRouter();
  const toast = useToast();
  const form = useRef<HTMLFormElement>(null);
  const [office, setOffice] = useState(initial);
  const { busy, problem, save, hasError } = useSaving(form);

  const errorFor = (name: "address" | "directions" | "hours" | "email" | "phone" | "mapUrl") =>
    hasError(name) ? t(`errors.${name}`) : undefined;

  return (
    <form
      ref={form}
      method="post"
      noValidate
      className="mt-6 space-y-5"
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        void save(async () => {
          const body = {
            office: parseForm(OfficeDetails, readForm(data)),
            updatedAt: office.updatedAt,
          };
          setOffice(await send("PUT", "contact", body, ManagedOffice));
          toast({ title: shared("done.saved") });
          router.refresh();
        });
      }}
    >
      <div role="alert">
        {problem && <Alert tone="danger">{shared(`problems.${problem}`)}</Alert>}
      </div>
      <BilingualField
        name="address"
        label={t("fields.address")}
        value={office.address}
        maxLength={300}
        rows={3}
        errorFor={() => errorFor("address")}
      />
      <BilingualField
        name="directions"
        label={t("fields.directions")}
        hint={t("fields.directionsHint")}
        value={office.directions}
        maxLength={1000}
        rows={4}
        errorFor={() => errorFor("directions")}
      />
      <BilingualField
        name="hours"
        label={t("fields.hours")}
        value={office.hours}
        maxLength={300}
        rows={2}
        errorFor={() => errorFor("hours")}
      />
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField
          label={t("fields.email")}
          name="email"
          type="email"
          maxLength={200}
          defaultValue={office.email ?? undefined}
          error={errorFor("email")}
        />
        <TextField
          label={t("fields.phone")}
          hint={t("fields.phoneHint")}
          name="phone"
          type="tel"
          maxLength={30}
          defaultValue={office.phone ?? undefined}
          error={errorFor("phone")}
        />
      </div>
      <TextField
        label={t("fields.mapUrl")}
        hint={t("fields.mapUrlHint")}
        name="mapUrl"
        type="url"
        maxLength={300}
        defaultValue={office.mapUrl ?? undefined}
        error={errorFor("mapUrl")}
      />
      <Button type="submit" disabled={busy} aria-busy={busy}>
        {t("saveOffice")}
      </Button>
    </form>
  );
}
