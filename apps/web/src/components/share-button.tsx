"use client";

import { buttonVariants } from "@ngc/ui";
import { Share2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";

/** Opens the phone's share menu, or copies the link where there is none. */
export function ShareButton({ title }: { title: string }) {
  const t = useTranslations("Share");
  const [result, setResult] = useState<"copied" | "failed" | null>(null);

  async function share() {
    const url = window.location.href;
    setResult(null);
    try {
      if (navigator.share) {
        await navigator.share({ title, url });
      } else {
        await navigator.clipboard.writeText(url);
        setResult("copied");
      }
    } catch (error) {
      // Closing the share menu is not a problem to report.
      if (!(error instanceof DOMException && error.name === "AbortError")) setResult("failed");
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <button type="button" onClick={share} className={buttonVariants({ variant: "secondary" })}>
        <Share2 aria-hidden />
        {t("share")}
      </button>
      <span role="status" className="text-sm text-muted-foreground">
        {result && t(result)}
      </span>
    </div>
  );
}
