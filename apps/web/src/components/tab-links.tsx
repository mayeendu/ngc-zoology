import { buttonVariants, cn } from "@ngc/ui";
import { Link } from "@/i18n/navigation";

/** Links between views of the same list, such as Upcoming and Past. */
export function TabLinks({
  label,
  items,
}: {
  label: string;
  items: { label: string; href: string; current: boolean }[];
}) {
  return (
    <nav aria-label={label} className="mt-6 flex flex-wrap gap-2">
      {items.map(({ label, href, current }) => (
        <Link
          key={href}
          href={href}
          aria-current={current ? "page" : undefined}
          className={cn(
            buttonVariants({ variant: current ? "primary" : "secondary" }),
            "no-underline",
          )}
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}
