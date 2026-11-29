import type { Node } from "@xyflow/react";
import { useSolutionStore } from "@fsd/entities/solution";
import type { TableData } from "@fsd/entities/solution";

export type GetNodes = () => Node<TableData>[];

/**
 * Reads the live diagram nodes when an operation runs (S5).
 *
 * TableNode handlers must not subscribe to `nodes`: dragging a single table
 * replaces the array on every frame, so a subscription would re-render every
 * TableNode on every drag frame. Handlers take this getter instead and read the
 * nodes at call time.
 */
export const getStoreNodes: GetNodes = () => useSolutionStore.getState().nodes;
