import {
  Alert,
  Badge,
  Button,
  Card,
  CheckboxField,
  ProgressBar,
  SelectField,
  Skeleton,
  StatTile,
  TextareaField,
  TextField,
} from "@ngc/ui";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import Image from "next/image";
import { notFound } from "next/navigation";
import butterfly from "@/assets/animals/butterfly.webp";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { FieldLabel } from "@/components/field-label";
import { Toasts } from "@/components/toasts";
import { getMe } from "@/lib/session";
import { FeedbackDemo, TableDemo } from "./demos";

type Props = { params: Promise<{ locale: string }> };

export const metadata: Metadata = { robots: { index: false, follow: false } };

const swatches = [
  ["Deep Forest", "#16382B", "Headings, buttons, links, footer"],
  ["Scientific Navy", "#14283F", "Research sections, focus ring"],
  ["Natural Ivory", "#F6F6EC", "Second background, text on dark"],
  ["Muted Sage", "#A9BBA0", "Quiet text on dark"],
  ["Earth Brown", "#7A4E2D", "Field labels, pinned items"],
  ["White", "#FFFFFF", "Main background"],
  ["Ink", "#1B2420", "Body text"],
  ["Soft Ink", "#4C5A52", "Captions"],
  ["Error", "#9B2C1F", "Urgent notices, errors"],
  ["Night", "#0F1A17", "Dark theme background"],
] as const;

/** Admin only on the live site (spec section 03). Open in development and in automated checks. */
async function canView() {
  if (process.env.NODE_ENV === "development" || process.env.STYLEGUIDE_OPEN === "true") {
    return true;
  }
  const me = await getMe();
  return me !== null && me !== "unavailable" && me.role === "admin" && me.status === "active";
}

export default async function StyleguidePage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  if (!(await canView())) notFound();
  const t = await getTranslations("Styleguide");

  return (
    <div className="mx-auto max-w-[1200px] space-y-16 px-4 py-12 md:px-6">
      <header>
        <Breadcrumbs current={t("title")} />
        <h1>{t("title")}</h1>
        <p className="mt-3 max-w-[70ch] text-muted-foreground">{t("intro")}</p>
      </header>

      <section aria-labelledby="colours">
        <h2 id="colours">{t("colours")}</h2>
        <ul className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-5">
          {swatches.map(([name, hex, use]) => (
            <li key={name} className="overflow-hidden rounded-card border border-border bg-surface">
              <div className="h-20" style={{ backgroundColor: hex }} />
              <div className="p-3 text-sm">
                <p className="font-medium">{name}</p>
                <p className="font-mono text-muted-foreground">{hex}</p>
                <p className="mt-1 text-muted-foreground">{use}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="type" className="space-y-4">
        <h2 id="type">{t("type")}</h2>
        <div className="grid gap-x-12 gap-y-8 lg:grid-cols-2">
          <div lang="en" className="space-y-4">
            <p className="font-display text-[2.375rem] leading-[1.08] text-heading lg:text-[3.75rem]">
              Study the animal life of Bangladesh
            </p>
            <p className="font-display text-[1.75rem] leading-tight text-heading lg:text-[2.5rem]">
              The people who will teach you
            </p>
            <p className="font-display text-[1.375rem] text-heading lg:text-[1.625rem]">
              From the microscope to the riverbank
            </p>
            <p>
              Students prepare slides, study specimens and record what they see in the field. The
              Ganges river dolphin, <i lang="la">Platanista gangetica</i>, lives in our rivers.
            </p>
          </div>
          <div lang="bn" className="space-y-4">
            <p className="font-display text-[2.1875rem] leading-[1.3] text-heading lg:text-[3.4375rem]">
              বাংলাদেশের প্রাণিজগৎ নিয়ে পড়ুন
            </p>
            <p className="font-display text-[1.75rem] leading-snug text-heading lg:text-[2.5rem]">
              যাঁরা আপনাকে পড়াবেন
            </p>
            <p className="font-display text-[1.375rem] text-heading lg:text-[1.625rem]">
              অণুবীক্ষণ যন্ত্র থেকে নদীর পাড়ে
            </p>
            <p className="leading-[1.75]">
              শিক্ষার্থীরা স্লাইড তৈরি করে, নমুনা পর্যবেক্ষণ করে এবং মাঠে যা দেখে তা লিখে রাখে। শুশুক,{" "}
              <i lang="la">Platanista gangetica</i>, আমাদের নদীতে বাস করে।
            </p>
          </div>
        </div>
        <p className="text-sm text-muted-foreground">Small · Captions, meta, table cells</p>
      </section>

      <section aria-labelledby="buttons" className="space-y-4">
        <h2 id="buttons">{t("buttons")}</h2>
        <div className="flex flex-wrap items-center gap-3">
          <Button>Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="destructive">Delete</Button>
          <Button disabled>Disabled</Button>
        </div>
        <div className="flex flex-wrap items-center gap-3 bg-hero-panel p-6">
          <Button variant="onDarkPrimary">Explore the department</Button>
          <Button variant="onDark">Meet our faculty</Button>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button size="sm">Small</Button>
          <Button size="md">Medium (48px)</Button>
          <Button size="lg">Large</Button>
        </div>
      </section>

      <section aria-labelledby="field-label">
        <h2 id="field-label">{t("fieldLabel")}</h2>
        <p className="mt-3 max-w-[38rem] text-muted-foreground">{t("fieldLabelIntro")}</p>
        <figure className="mt-6 grid gap-4 md:grid-cols-[3fr_2fr] md:items-end">
          <Image
            src={butterfly}
            alt={t("fieldLabelAlt")}
            className="w-full"
            sizes="(min-width: 768px) 60vw, 100vw"
          />
          <FieldLabel
            bangla="কালিম প্রজাপতি"
            english="Common Mormon"
            scientific="Papilio polytes"
            place="Sundarbans National Park"
            date="May 2025"
            photographer="Tisha Mukherjee (CC BY-SA 4.0)"
          />
        </figure>
      </section>

      <section aria-labelledby="forms" className="space-y-6">
        <h2 id="forms">{t("forms")}</h2>
        <div className="grid gap-6 md:grid-cols-2">
          <TextField label="Full name" hint="As written on your college ID card." />
          <TextField label="Email" type="email" error="Enter a complete email address." />
          <SelectField label="Year" defaultValue="1">
            <option value="1">First year</option>
            <option value="2">Second year</option>
          </SelectField>
          <TextField label="Date" type="date" />
          <TextareaField label="Message" />
          <CheckboxField label="Email me when this changes" defaultChecked />
        </div>
      </section>

      <section aria-labelledby="badges" className="space-y-4">
        <h2 id="badges">{t("badges")}</h2>
        <div className="flex flex-wrap gap-2">
          <Badge variant="urgent">Urgent</Badge>
          <Badge variant="pinned">Pinned</Badge>
          <Badge variant="new">New</Badge>
          <Badge variant="updated">Updated</Badge>
          <Badge>Second year</Badge>
          <Badge variant="urgent" lang="bn">
            জরুরি
          </Badge>
        </div>
      </section>

      <section aria-labelledby="feedback" className="space-y-4">
        <h2 id="feedback">{t("feedback")}</h2>
        <Alert title="The office is closed on Friday">Send questions by email instead.</Alert>
        <Alert tone="success">Your password is saved.</Alert>
        <Alert
          tone="danger"
          title="We couldn't load the routine"
          action={
            <Button size="sm" variant="secondary">
              Try again
            </Button>
          }
        >
          Check your connection.
        </Alert>
        <Toasts>
          <FeedbackDemo />
        </Toasts>
        <ProgressBar label="Uploading guide" value={60} />
      </section>

      <section aria-labelledby="data" className="space-y-6">
        <h2 id="data">{t("data")}</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <StatTile label="Sample count" value="12" note="Made-up number" />
          <StatTile label="Waiting for approval" value="3" />
        </div>
        <TableDemo />
      </section>

      <section aria-labelledby="loading" className="space-y-4">
        <h2 id="loading">{t("loading")}</h2>
        <Card aria-busy="true" aria-label="Loading" role="status" className="max-w-sm space-y-3">
          <Skeleton className="h-6 w-3/4" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-2/3" />
        </Card>
      </section>
    </div>
  );
}
