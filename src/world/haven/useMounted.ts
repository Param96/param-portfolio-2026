import { useSyncExternalStore } from "react";

const never = () => () => {};
/** False on the server and while the page is being taken over, true afterwards. */
export const useMounted = () => useSyncExternalStore(never, () => true, () => false);
