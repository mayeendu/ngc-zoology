import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "../lib/cn";

export type SortState = { key: string; direction: "ascending" | "descending" };

export type DataTableColumn<Row> = {
  key: string;
  header: string;
  cell: (row: Row) => ReactNode;
  sortable?: boolean;
};

export type DataTableProps<Row> = {
  /** Describes the table to screen readers. */
  caption: string;
  columns: DataTableColumn<Row>[];
  rows: Row[];
  rowKey: (row: Row) => string;
  sort?: SortState | undefined;
  /** Called with the new order. Sorting itself belongs to the caller or the API. */
  onSortChange?: (sort: SortState) => void;
  /** Shown instead of the table when there are no rows. */
  empty?: ReactNode;
};

/**
 * A table that becomes stacked cards on phones, where the sort buttons stay above the cards.
 * The explicit roles keep it a table for screen readers when CSS changes the layout.
 */
export function DataTable<Row>({
  caption,
  columns,
  rows,
  rowKey,
  sort,
  onSortChange,
  empty,
}: DataTableProps<Row>) {
  if (rows.length === 0 && empty) return empty;

  return (
    <table role="table" className="block w-full text-left text-sm md:table">
      <caption className="sr-only">{caption}</caption>
      <thead role="rowgroup" className="block md:table-header-group">
        <tr role="row" className="flex flex-wrap gap-2 pb-3 md:table-row">
          {columns.map(({ key, header, sortable }) => {
            const active = sort?.key === key ? sort.direction : undefined;
            const canSort = sortable && onSortChange;
            const Icon =
              active === "ascending" ? ArrowUp : active === "descending" ? ArrowDown : ArrowUpDown;
            return (
              <th
                key={key}
                role="columnheader"
                scope="col"
                aria-sort={active}
                className={cn(
                  "font-semibold text-muted-foreground md:border-b md:border-border md:px-3 md:py-2",
                  !canSort && "max-md:sr-only",
                )}
              >
                {canSort ? (
                  <button
                    type="button"
                    onClick={() =>
                      onSortChange({
                        key,
                        direction: active === "ascending" ? "descending" : "ascending",
                      })
                    }
                    className="inline-flex min-h-11 items-center gap-1.5 rounded-control border border-border px-3 hover:text-foreground md:border-0 md:px-0"
                  >
                    {header}
                    <Icon aria-hidden className="size-4" />
                  </button>
                ) : (
                  header
                )}
              </th>
            );
          })}
        </tr>
      </thead>
      <tbody role="rowgroup" className="block space-y-3 md:table-row-group">
        {rows.map((row) => (
          <tr
            key={rowKey(row)}
            role="row"
            className="block rounded-card border border-border bg-surface p-4 md:table-row md:rounded-none md:border-0 md:bg-transparent md:hover:bg-soft"
          >
            {columns.map(({ key, header, cell }) => (
              <td
                key={key}
                role="cell"
                className="flex justify-between gap-4 py-1.5 md:table-cell md:border-b md:border-border md:px-3 md:py-3"
              >
                <span aria-hidden className="text-muted-foreground md:hidden">
                  {header}
                </span>
                <span className="min-w-0 break-words text-right md:text-left">{cell(row)}</span>
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
