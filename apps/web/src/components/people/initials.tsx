import { cn } from "@ngc/ui";
import { initials } from "@/lib/people";

/** Stands in for a photo. The name is always written beside it, so screen readers skip this. */
export function Initials({
  name,
  lang,
  large = false,
}: {
  name: string;
  lang?: string | undefined;
  large?: boolean;
}) {
  return (
    <span
      aria-hidden
      lang={lang}
      className={cn(
        "flex shrink-0 items-center justify-center rounded-control bg-soft font-display leading-none text-soft-foreground",
        large ? "size-24 text-3xl md:size-32 md:text-4xl" : "size-16 text-xl",
      )}
    >
      {initials(name)}
    </span>
  );
}
