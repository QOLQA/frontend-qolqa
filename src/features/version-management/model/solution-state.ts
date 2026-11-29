import type { SolutionStore } from "@fsd/entities/solution";
import { useSolutionStore } from "@fsd/entities/solution";

/**
 * Reads the live solution state outside of a zustand subscription (S10).
 *
 * The unsaved-canvas warning must not subscribe to the store: a drag produces
 * one store change per frame, and evaluating `hasUnsavedCanvasChanges` on every
 * one of them serializes the whole canvas twice. The warning therefore takes
 * this accessor and reads the state only when the browser fires `beforeunload`.
 *
 * The accessor also keeps the hook module free of `useSolutionStore` as a
 * value, which the React Compiler hooks rule rejects (the compiler would skip
 * the module otherwise) — same pattern as `getStoreNodes` in
 * src/features/schema-modeling/model/store-nodes.ts.
 */
export const getSolutionState = (): SolutionStore => useSolutionStore.getState();
