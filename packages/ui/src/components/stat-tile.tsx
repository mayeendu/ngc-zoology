import type { ReactNode } from "react";
import { Card } from "./card";

export type StatTileProps = { label: string; value: ReactNode; note?: string };

export function StatTile({ label, value, note }: StatTileProps) {
  return (
    <Card className="p-5">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="mt-1 font-display text-3xl font-semibold text-heading">{value}</p>
      {note && <p className="mt-1 text-sm text-muted-foreground">{note}</p>}
    </Card>
  );
}
