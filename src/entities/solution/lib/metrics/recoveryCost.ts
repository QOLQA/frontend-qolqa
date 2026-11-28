import type { Edge, Node } from "@xyflow/react";
import type { TableData } from "@fsd/entities/solution";
import { calculateAccessPatternPure } from "./accessPattern";

/**
 * Checks if a column type is complex (e.g., array[])
 */
function isComplexAttribute(type: string): boolean {
	if (!type) return false;
	const lowerType = type.toLowerCase();
	return lowerType.includes("[]") || lowerType.includes("array");
}

/**
 * Counts all simple attributes (columns) in nodes including nested tables.
 * Excludes complex attributes like arrays.
 */
function getTotalAttributes(nodes: Node<TableData>[]): number {
	let totalAttributes = 0;

	const countAttributesRecursively = (table: TableData): number => {
		// Only count columns that are NOT complex
		let count = table.columns
			? table.columns.filter((col) => !isComplexAttribute(col.type)).length
			: 0;

		// Process nested tables if they exist
		if (table.nestedTables && table.nestedTables.length > 0) {
			table.nestedTables.forEach((nestedTable) => {
				count += countAttributesRecursively(nestedTable);
			});
		}

		return count;
	};

	nodes.forEach((node) => {
		totalAttributes += countAttributesRecursively(node.data);
	});

	return totalAttributes;
}

/**
 * Counts all complex elements: nested tables and complex columns (arrays)
 */
function getTotalNestedTables(nodes: Node<TableData>[]): number {
	let totalNestedTables = 0;

	const countNestedTablesRecursively = (table: TableData): number => {
		let count = 0;

		// Count columns that ARE complex
		if (table.columns) {
			count += table.columns.filter((col) => isComplexAttribute(col.type)).length;
		}

		// Process nested tables if they exist
		if (table.nestedTables && table.nestedTables.length > 0) {
			count += table.nestedTables.length;

			// Recursively count complex elements within nested tables
			table.nestedTables.forEach((nestedTable) => {
				count += countNestedTablesRecursively(nestedTable);
			});
		}

		return count;
	};

	nodes.forEach((node) => {
		totalNestedTables += countNestedTablesRecursively(node.data);
	});

	return totalNestedTables;
}

/**
 * Recovery cost formula when the access pattern is already known.
 *
 * Split out of `calculateRecoveryCostPure` so a one-pass caller (e.g.
 * `calculateMetricsSummary`) can reuse an access pattern it already computed
 * instead of recomputing it here (see
 * odd/tasks/optimize-metrics-calculation.md, L5/L14).
 */
export function calculateRecoveryCostFromAccessPattern(
	nodes: Node<TableData>[],
	accessPattern: number
): number {
	const totalAttributes = getTotalAttributes(nodes);
	const totalNestedTables = getTotalNestedTables(nodes);

	const recoveryCost =
		totalAttributes * 0.51 + totalNestedTables * 0.49 + accessPattern;

	const roundedRecoveryCost = Math.round(recoveryCost * 100) / 100;
	return parseFloat(roundedRecoveryCost.toFixed(2));
}

/**
 * Pure function to calculate recovery cost without caching
 */
export function calculateRecoveryCostPure(
	nodes: Node<TableData>[],
	edges: Edge[]
): number {
	return calculateRecoveryCostFromAccessPattern(
		nodes,
		calculateAccessPatternPure(nodes, edges || [])
	);
}

/**
 * Main export function: computes the recovery cost on every call.
 *
 * There is no internal cache (see odd/tasks/optimize-metrics-calculation.md,
 * L10/L13); the access pattern is computed in the same pass instead of going
 * through another cached module-level singleton.
 */
export function getRecoveryCost(
	nodes: Node<TableData>[],
	edges: Edge[]
): number {
	return calculateRecoveryCostPure(nodes, edges);
}

