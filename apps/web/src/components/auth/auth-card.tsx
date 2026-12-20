import type { ReactNode } from "react";

export function AuthCard({ title, intro, children }: CardProps) {
  return (
    <div className="mx-auto w-full max-w-md px-4 py-12 md:py-20">
      <div className="rounded-card border border-border bg-surface p-6 md:p-8">
        <h1>{title}</h1>
        {intro && <p className="mt-2 text-muted-foreground">{intro}</p>}
        <div className="mt-6">{children}</div>
      </div>
    </div>
  );
}

type CardProps = { title: string; intro?: string; children: ReactNode };
