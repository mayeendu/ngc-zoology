"use client";

import {
  Badge,
  Button,
  ConfirmDialog,
  DataTable,
  EmptyState,
  FilterChip,
  useToast,
  type SortState,
} from "@ngc/ui";
import { SearchX } from "lucide-react";
import { useState } from "react";

const categories = ["Exam", "Class", "Event"] as const;

// Made-up rows, only to show the component.
const rows = [
  { id: "1", title: "Sample exam notice", category: "Exam", date: "2026-12-14", urgent: true },
  { id: "2", title: "Sample class notice", category: "Class", date: "2026-12-10", urgent: false },
  { id: "3", title: "Sample event notice", category: "Event", date: "2026-12-02", urgent: false },
];

export function TableDemo() {
  const [selected, setSelected] = useState<string[]>([...categories]);
  const [sort, setSort] = useState<SortState>({ key: "date", direction: "descending" });

  const toggle = (name: string) =>
    setSelected((now) => (now.includes(name) ? now.filter((n) => n !== name) : [...now, name]));

  const key = sort.key as "title" | "date";
  const sorted = rows
    .filter((row) => selected.includes(row.category))
    .sort((a, b) => a[key].localeCompare(b[key]) * (sort.direction === "ascending" ? 1 : -1));

  return (
    <div className="space-y-4">
      <div role="group" aria-label="Category" className="flex flex-wrap gap-2">
        {categories.map((name) => (
          <FilterChip key={name} selected={selected.includes(name)} onClick={() => toggle(name)}>
            {name}
          </FilterChip>
        ))}
      </div>
      <DataTable
        caption="Sample notices"
        columns={[
          { key: "title", header: "Title", cell: (row) => row.title, sortable: true },
          { key: "category", header: "Category", cell: (row) => row.category },
          {
            key: "status",
            header: "Status",
            cell: (row) => (row.urgent ? <Badge variant="urgent">Urgent</Badge> : "Normal"),
          },
          { key: "date", header: "Date", cell: (row) => row.date, sortable: true },
        ]}
        rows={sorted}
        rowKey={(row) => row.id}
        sort={sort}
        onSortChange={setSort}
        empty={
          <EmptyState
            icon={<SearchX />}
            title="No notices match"
            description="Try another category, or clear the filters to see everything."
            action={
              <Button variant="secondary" onClick={() => setSelected([...categories])}>
                Clear filters
              </Button>
            }
          />
        }
      />
    </div>
  );
}

export function FeedbackDemo() {
  const toast = useToast();

  return (
    <div className="flex flex-wrap gap-3">
      <Button variant="secondary" onClick={() => toast({ title: "Changes saved" })}>
        Show toast
      </Button>
      <ConfirmDialog
        trigger={<Button variant="destructive">Delete notice</Button>}
        title="Delete this notice?"
        description="Students will no longer see it. You can undo this for 10 seconds."
        confirmLabel="Delete notice"
        cancelLabel="Cancel"
        destructive
        onConfirm={() =>
          toast({
            title: "Notice deleted",
            action: { label: "Undo", onClick: () => toast({ title: "Notice restored" }) },
          })
        }
      />
    </div>
  );
}
