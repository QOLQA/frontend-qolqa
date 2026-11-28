"use client";

import { useMemo } from "react";
import type { Node } from "@xyflow/react";
import { useShallow } from "zustand/react/shallow";
import {
	useSolutionStore,
	type SolutionStore,
	type TableData,
} from "@fsd/entities/solution";

type StructuralKey = Array<string | TableData>;

/**
 * Structural fingerprint of the canvas: `[id, data]` per node, in canvas order.
 *
 * `position`, `selected`, `dragging`, `measured` and the other per-interaction
 * fields of a node are deliberately absent: dragging, selecting or resizing a
 * table only replaces the node objects and the nodes array (that is what
 * `applyNodeChanges` does), it never replaces `data`. Comparing the flat key
 * with `useShallow` is element-wise on stable primitives (ids) and stable
 * references (`data`), so the key changes only when the schema structure really
 * changes.
 */
function selectStructuralKey(state: SolutionStore): StructuralKey {
	return state.nodes.flatMap((node) => [node.id, node.data]);
}

function selectStructuralIds(structuralKey: StructuralKey): Set<string> {
	return new Set(
		structuralKey.filter((entry): entry is string => typeof entry === "string")
	);
}

/**
 * Returns a nodes array for the metric functions whose identity changes only
 * when the schema structure changes.
 *
 * The metric functions take `Node<TableData>[]` and read `node.id` (edges
 * reference node ids) and `node.data`; `node.type` is a constant discriminator
 * for these nodes and positions are irrelevant to every metric. The snapshot is
 * rebuilt from the structural key on a real edit (real `Node` objects, real
 * positions, no synthetic values and no casts) and keeps its identity on every
 * position/select/dimensions frame, which is what makes the metric memos skip
 * those frames.
 */
export function useStructuralNodes(): Node<TableData>[] {
	const structuralKey = useSolutionStore(useShallow(selectStructuralKey));

	return useMemo(() => {
		const structuralIds = selectStructuralIds(structuralKey);

		return useSolutionStore
			.getState()
			.nodes.filter((node) => structuralIds.has(node.id));
	}, [structuralKey]);
}
