"use client";

import * as RadixToast from "@radix-ui/react-toast";
import { X } from "lucide-react";
import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import { Button } from "./button";

export type Toast = {
  title: string;
  description?: string;
  /** A quick follow-up such as "Undo". The same action must also exist elsewhere. */
  action?: { label: string; onClick: () => void };
};

const ToastContext = createContext<((toast: Toast) => void) | null>(null);

/** Returns a function that shows a short message, for example after saving. */
export function useToast() {
  const show = useContext(ToastContext);
  if (!show) throw new Error("useToast must be used inside <ToastProvider>");
  return show;
}

type ProviderProps = { children: ReactNode; regionLabel: string; closeLabel: string };

export function ToastProvider({ children, regionLabel, closeLabel }: ProviderProps) {
  const [toasts, setToasts] = useState<(Toast & { id: number })[]>([]);

  const show = useCallback((toast: Toast) => {
    setToasts((current) => [...current, { ...toast, id: (current.at(-1)?.id ?? 0) + 1 }]);
  }, []);
  const remove = (id: number) => setToasts((current) => current.filter((t) => t.id !== id));

  return (
    <ToastContext.Provider value={show}>
      <RadixToast.Provider label={regionLabel}>
        {children}
        {toasts.map(({ id, title, description, action }) => (
          <RadixToast.Root
            key={id}
            // Messages with an action stay longer, so there is time to use it.
            duration={action ? 10_000 : 5_000}
            onOpenChange={(open) => !open && remove(id)}
            className="flex animate-fade-in items-center gap-3 rounded-control border border-border bg-surface p-3 pl-4 text-sm text-foreground shadow-raised"
          >
            <div className="mr-auto min-w-0">
              <RadixToast.Title className="font-semibold">{title}</RadixToast.Title>
              {description && (
                <RadixToast.Description className="text-muted-foreground">
                  {description}
                </RadixToast.Description>
              )}
            </div>
            {action && (
              <RadixToast.Action asChild altText={action.label}>
                <Button variant="secondary" onClick={action.onClick}>
                  {action.label}
                </Button>
              </RadixToast.Action>
            )}
            <RadixToast.Close asChild>
              <Button variant="ghost" size="icon" aria-label={closeLabel}>
                <X aria-hidden />
              </Button>
            </RadixToast.Close>
          </RadixToast.Root>
        ))}
        <RadixToast.Viewport
          label={regionLabel}
          className="fixed bottom-4 right-4 z-50 flex w-[min(24rem,calc(100vw-2rem))] flex-col gap-2"
        />
      </RadixToast.Provider>
    </ToastContext.Provider>
  );
}
