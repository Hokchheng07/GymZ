import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/** True only in the browser after hydration. Use before reading the clock or localStorage. */
export function useMounted() {
  return useSyncExternalStore(subscribe, () => true, () => false);
}
