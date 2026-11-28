import type { Edge, Node } from "@xyflow/react";
import type { TableData } from "@fsd/entities/solution";
import { calculateAccessPatternPure } from "./accessPattern";
import { calculateRecoveryCostFromAccessPattern } from "./recoveryCost";
import { getRedundancyMetrics } from "./redundancy";

export type MetricsSummary = {
	accessPattern: number;
	recoveryCost: number;
	redundancy: number;
};

/**
 * Computes the three schema metrics in one pass (T3).
 *
 * The access pattern is the only input shared by two metrics: it is computed
 * once here and handed to the recovery cost formula, instead of being
 * recomputed inside it (see odd/tasks/optimize-metrics-calculation.md, L5).
 * Every value is identical to the individual functions
 * (`getAccessPattern`, `getRecoveryCost`, `getRedundancyMetrics`), which stay
 * exported as compatible wrappers.
 */
export function calculateMetricsSummary(
	nodes: Node<TableData>[],
	edges: Edge[]
): MetricsSummary {
	const accessPattern = calculateAccessPatternPure(nodes, edges || []);

	return {
		accessPattern,
		recoveryCost: calculateRecoveryCostFromAccessPattern(nodes, accessPattern),
		redundancy: getRedundancyMetrics(nodes),
	};
}
