import { Alert } from "@ngc/ui";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import type { z } from "zod";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { loadPrivate } from "@/lib/api";
import type { ContentSection } from "@/lib/content";

type Props<T> = {
  section: ContentSection;
  /** `new`, or the id of the content to edit. */
  id: string;
  schema: z.ZodType<T>;
  texts: { title: string; write: string; edit: string };
  children: (initial: T | null) => ReactNode;
};

/** Loads the content for an admin form and puts the page heading above it. */
export async function EditPage<T>({ section, id, schema, texts, children }: Props<T>) {
  const t = await getTranslations("AdminContent");
  const dashboard = await getTranslations("Dashboard");
  const isNew = id === "new";
  const result = isNew
    ? null
    : await loadPrivate(`/admin/${section}/${encodeURIComponent(id)}`, schema);
  if (result && !result.ok && result.reason === "notFound") notFound();
  const heading = isNew ? texts.write : texts.edit;

  return (
    <div className="mx-auto max-w-[46rem] px-4 py-12 md:px-6">
      <Breadcrumbs
        parents={[
          { label: dashboard("title"), href: "/dashboard" },
          { label: texts.title, href: `/dashboard/admin/${section}` },
        ]}
        current={heading}
      />
      <h1>{heading}</h1>
      {result && !result.ok ? (
        <Alert tone="danger" title={t("unavailableTitle")} className="mt-6">
          {t("unavailableBody")}
        </Alert>
      ) : (
        children(result?.data ?? null)
      )}
    </div>
  );
}
