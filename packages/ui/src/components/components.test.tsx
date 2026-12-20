import { renderToStaticMarkup as render } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { DataTable } from "./data-table";
import { FilterChip } from "./filter-chip";
import { ProgressBar } from "./progress-bar";
import { SelectField } from "./select-field";
import { TextField } from "./text-field";

describe("fields", () => {
  it("connects the label and the error to the control", () => {
    const html = render(<TextField label="Email" hint="Hint" error="Wrong" />);
    const id = /<input id="([^"]+)"/.exec(html)?.[1];
    expect(id).toBeTruthy();
    expect(html).toContain(`for="${id}"`);
    expect(html).toContain(`aria-describedby="${id}-note"`);
    expect(html).toContain(`id="${id}-note"`);
    expect(html).toContain('aria-invalid="true"');
    expect(html).toContain("Wrong");
    expect(html).not.toContain("Hint");
  });

  it("adds no error attributes to a valid control", () => {
    const html = render(<SelectField label="Year" />);
    expect(html).not.toContain("aria-invalid=");
    expect(html).not.toContain("aria-describedby");
  });
});

describe("DataTable", () => {
  const props = {
    caption: "Courses",
    columns: [
      { key: "code", header: "Code", cell: (row: { code: string }) => row.code, sortable: true },
    ],
    rowKey: (row: { code: string }) => row.code,
    onSortChange: () => {},
  };

  it("states the sort order", () => {
    const html = render(
      <DataTable
        {...props}
        rows={[{ code: "Z1" }]}
        sort={{ key: "code", direction: "descending" }}
      />,
    );
    expect(html).toContain('aria-sort="descending"');
    expect(html).toContain("Z1");
  });

  it("shows the empty state when there are no rows", () => {
    expect(render(<DataTable {...props} rows={[]} empty={<p>None</p>} />)).toBe("<p>None</p>");
  });
});

it("keeps progress between 0 and 100", () => {
  expect(render(<ProgressBar label="Upload" value={140} />)).toContain('aria-valuenow="100"');
  expect(render(<ProgressBar label="Upload" value={-5} />)).toContain('aria-valuenow="0"');
});

it("exposes whether a filter is on", () => {
  expect(render(<FilterChip selected>Exam</FilterChip>)).toContain('aria-pressed="true"');
});
