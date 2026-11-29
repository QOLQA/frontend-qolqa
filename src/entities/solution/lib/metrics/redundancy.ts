import type { Node } from "@xyflow/react";
import type { TableData } from "@fsd/entities/solution";

/**
 * Collects all table names including nested tables
 */
function getAllTableNames(nodes: Node<TableData>[]): string[] {
	const allNames: string[] = [];

	const collectNamesRecursively = (table: TableData): void => {
		// Add current table name
		allNames.push(table.label);

		// Process nested tables if they exist
		if (table.nestedTables && table.nestedTables.length > 0) {
			table.nestedTables.forEach((nestedTable) => {
				collectNamesRecursively(nestedTable);
			});
		}
	};

	nodes.forEach((node) => {
		collectNamesRecursively(node.data);
	});

	return allNames;
}

/**
 * Counts duplicate table names and returns total duplications
 */
function countDuplicateNames(names: string[]): number {
	const nameCountMap = new Map<string, number>();
	let totalDuplications = 0;

	// Count occurrences of each name
	names.forEach((name) => {
		const currentCount = nameCountMap.get(name) || 0;
		nameCountMap.set(name, currentCount + 1);
	});

	// Calculate total duplications (occurrences - 1 for each duplicated name)
	nameCountMap.forEach((count) => {
		if (count > 1) {
			totalDuplications += count - 1; // Each extra occurrence is a duplication
		}
	});

	return totalDuplications;
}

/**
 * Pure function to calculate redundancy metrics without caching
 */
export function calculateRedundancyMetricsPure(nodes: Node<TableData>[]): number {
	const allTableNames = getAllTableNames(nodes);
	const totalDuplications = countDuplicateNames(allTableNames);

	return parseFloat(totalDuplications.toFixed(2));
}

/**
 * Main export function: computes the redundancy on every call.
 *
 * There is no internal cache (see odd/tasks/optimize-metrics-calculation.md,
 * L10/L13): hashing the graph cost 12-15x the real computation.
 */
export function getRedundancyMetrics(nodes: Node<TableData>[]): number {
	return calculateRedundancyMetricsPure(nodes);
}

