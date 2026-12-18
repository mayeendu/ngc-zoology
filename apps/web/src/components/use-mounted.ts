import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/** True only in the browser after hydration, so client-only UI doesn't mismatch the server HTML. */
export function useMounted(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}
