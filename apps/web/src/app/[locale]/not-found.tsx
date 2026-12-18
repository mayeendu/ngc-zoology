import { buttonVariants } from "@ngc/ui";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

export default function NotFound() {
  const t = useTranslations("NotFound");
  return (
    <div className="mx-auto max-w-[70ch] px-4 py-24 text-center md:px-6">
      <p className="font-mono text-sm text-muted-foreground">404</p>
      <h1 className="mt-2">{t("title")}</h1>
      <p className="mt-4 text-muted-foreground">{t("body")}</p>
      <Link href="/" className={buttonVariants({ className: "mt-8 no-underline" })}>
        {t("home")}
      </Link>
    </div>
  );
}
