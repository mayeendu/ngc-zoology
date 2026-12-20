"use client";

import { buttonVariants } from "@ngc/ui";
import { Monitor, Moon, Sun } from "lucide-react";
import { useTranslations } from "next-intl";
import { useTheme } from "next-themes";
import { useMounted } from "./use-mounted";

const order = ["light", "dark", "system"] as const;
type ThemeChoice = (typeof order)[number];

const icons = { light: Sun, dark: Moon, system: Monitor } satisfies Record<ThemeChoice, unknown>;

/** Cycles light → dark → follow device. The label always names the current choice. */
export function ThemeToggle() {
  const t = useTranslations("Theme");
  const { theme, setTheme } = useTheme();
  const mounted = useMounted();

  const current: ThemeChoice =
    mounted && order.includes(theme as ThemeChoice) ? (theme as ThemeChoice) : "system";
  const next = order[(order.indexOf(current) + 1) % order.length] ?? "system";
  const Icon = icons[current];

  return (
    <button
      type="button"
      className={buttonVariants({ variant: "ghost", size: "icon" })}
      onClick={() => setTheme(next)}
      aria-label={`${t("label")}: ${t(current)}`}
      title={`${t("label")}: ${t(current)}`}
    >
      <Icon aria-hidden />
    </button>
  );
}
