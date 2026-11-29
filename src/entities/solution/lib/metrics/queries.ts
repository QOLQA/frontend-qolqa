import type { Edge, Node } from "@xyflow/react";
import type { Query, TableData } from "@fsd/entities/solution";

/**
 * Gets all table names, including nested tables
 * Returns a map of table name -> set of table IDs with that name
 */
function getAllTableNames(nodes: Node<TableData>[]): Map<string, Set<string>> {
	const tableNamesMap = new Map<string, Set<string>>();

	const extractNamesRecursively = (table: TableData) => {
		if (!tableNamesMap.has(table.label)) {
			tableNamesMap.set(table.label, new Set());
		}
		tableNamesMap.get(table.label)!.add(table.id);

		// Process nested tables if they exist
		if (table.nestedTables && table.nestedTables.length > 0) {
			table.nestedTables.forEach((nestedTable) => {
				extractNamesRecursively(nestedTable);
			});
		}
	};

	nodes.forEach((node) => {
		extractNamesRecursively(node.data);
	});

	return tableNamesMap;
}

/**
 * Gets all unique table names as an array (for UI purposes)
 * @param nodes - Array of nodes
 * @returns Array of unique table names
 */
export function getUniqueTableNames(nodes: Node<TableData>[]): string[] {
	const tableNamesMap = getAllTableNames(nodes);
	return Array.from(tableNamesMap.keys());
}

/**
 * Adds bidirectional nested relationships to the graph using table IDs
 */
function addNestedRelationships(
	graph: Map<string, Set<string>>,
	table: TableData,
	parentId?: string
) {
	const currentTableId = table.id;

	// Initialize current table in graph if not exists
	if (!graph.has(currentTableId)) {
		graph.set(currentTableId, new Set());
	}

	// Add bidirectional relationship with parent if exists
	if (parentId) {
		if (!graph.has(parentId)) {
			graph.set(parentId, new Set());
		}

		// Bidirectional: parent <-> child
		graph.get(parentId)!.add(currentTableId);
		graph.get(currentTableId)!.add(parentId);
	}

	// Process nested tables recursively
	if (table.nestedTables && table.nestedTables.length > 0) {
		table.nestedTables.forEach((nestedTable) => {
			addNestedRelationships(graph, nestedTable, currentTableId);
		});
	}
}

/**
 * Maps every flow node id to its table id, so edges are resolved in O(1)
 * instead of scanning `nodes` for each edge endpoint.
 * Uses the first node found for an id, matching the previous `nodes.find`.
 */
function buildFlowIdToTableId(nodes: Node<TableData>[]): Map<string, string> {
	const flowIdToTableId = new Map<string, string>();

	nodes.forEach((node) => {
		if (!flowIdToTableId.has(node.id)) {
			flowIdToTableId.set(node.id, node.data.id);
		}
	});

	return flowIdToTableId;
}

/**
 * Builds a connection graph between nodes using table IDs
 */
function buildConnectionGraph(
	nodes: Node<TableData>[],
	edges: Edge[]
): Map<string, Set<string>> {
	const graph = new Map<string, Set<string>>();

	// Initialize all parent nodes in the graph and add nested relationships
	nodes.forEach((node) => {
		addNestedRelationships(graph, node.data);
	});

	const flowIdToTableId = buildFlowIdToTableId(nodes);

	// Add BIDIRECTIONAL connections based on edges (edges represent relationships that can be traversed both ways)
	edges.forEach((edge) => {
		const sourceId = flowIdToTableId.get(edge.source);
		const targetId = flowIdToTableId.get(edge.target);

		// Edges pointing at unknown flow nodes are ignored
		if (sourceId === undefined || targetId === undefined) return;

		if (!graph.has(sourceId)) graph.set(sourceId, new Set());
		if (!graph.has(targetId)) graph.set(targetId, new Set());

		// Bidirectional: source <-> target (can traverse both ways)
		graph.get(sourceId)!.add(targetId);
		graph.get(targetId)!.add(sourceId);
	});

	return graph;
}

/**
 * Computes the connected component of every table id in one pass over the
 * graph. Two table ids are connected (there is a path between them) exactly
 * when they share a component id.
 */
function computeComponentByTableId(
	graph: Map<string, Set<string>>
): Map<string, number> {
	const componentByTableId = new Map<string, number>();
	let nextComponentId = 0;

	for (const startId of graph.keys()) {
		if (componentByTableId.has(startId)) continue;

		const componentId = nextComponentId;
		nextComponentId += 1;

		const stack = [startId];
		componentByTableId.set(startId, componentId);

		while (stack.length > 0) {
			const current = stack.pop()!;
			const neighbors = graph.get(current);
			if (!neighbors) continue;

			for (const neighbor of neighbors) {
				if (componentByTableId.has(neighbor)) continue;
				componentByTableId.set(neighbor, componentId);
				stack.push(neighbor);
			}
		}
	}

	return componentByTableId;
}

/**
 * Resolves the component ids reachable from a collection name.
 * A name maps to every table id that carries it, so duplicate names yield a
 * set of components: the name is connected to another name when the two sets
 * intersect.
 */
function getComponentsForName(
	name: string,
	tableNamesMap: Map<string, Set<string>>,
	componentByTableId: Map<string, number>
): Set<number> | null {
	const tableIds = tableNamesMap.get(name);
	if (!tableIds || tableIds.size === 0) return null;

	const components = new Set<number>();

	// Every table id is initialized in the graph by addNestedRelationships, so
	// this lookup always hits; the guard only keeps the set free of `undefined`.
	for (const tableId of tableIds) {
		const componentId = componentByTableId.get(tableId);
		if (componentId !== undefined) components.add(componentId);
	}

	return components;
}

function setsIntersect(
	first: Set<number>,
	second: Set<number>
): boolean {
	// Iterate the smaller set to keep the pairwise check cheap.
	const [smaller, larger] =
		first.size <= second.size ? [first, second] : [second, first];

	for (const value of smaller) {
		if (larger.has(value)) return true;
	}

	return false;
}

/**
 * Verifies if every pair of distinct collection names is connected: for each
 * pair, SOME table instance of one name and SOME table instance of the other
 * share a connected component. Pairwise, not "all in one component".
 */
function hasPathBetweenAllTables(
	collections: string[],
	tableNamesMap: Map<string, Set<string>>,
	componentByTableId: Map<string, number>
): boolean {
	// Remove duplicates from collections
	const uniqueCollections = Array.from(new Set(collections));

	if (uniqueCollections.length === 0) return true;

	const componentsByCollection = uniqueCollections.map((name) =>
		getComponentsForName(name, tableNamesMap, componentByTableId)
	);

	// If any collection doesn't exist, query cannot be handled
	if (componentsByCollection.some((components) => components === null)) {
		return false;
	}

	// A single collection only had to exist
	if (uniqueCollections.length === 1) return true;

	for (let i = 0; i < componentsByCollection.length; i++) {
		for (let j = i + 1; j < componentsByCollection.length; j++) {
			if (!setsIntersect(componentsByCollection[i]!, componentsByCollection[j]!)) {
				return false;
			}
		}
	}

	return true;
}

/**
 * Verifies if a query is completely handled
 */
function isQueryFullyHandled(
	collections: string[],
	tableNamesMap: Map<string, Set<string>>,
	componentByTableId: Map<string, number>
): boolean {
	// 1. Verify that all tables exist (including nested ones)
	const allTablesExist = collections.every((collection) =>
		tableNamesMap.has(collection)
	);
	if (!allTablesExist) return false;

	// 2. Verify that every pair of tables is connected
	return hasPathBetweenAllTables(
		collections,
		tableNamesMap,
		componentByTableId
	);
}

/**
 * Counts the handled queries
 */
function getHandledQueriesCount(
	queries: Query[],
	tableNamesMap: Map<string, Set<string>>,
	componentByTableId: Map<string, number>
): number {
	const handledQueries = queries.filter((query) =>
		isQueryFullyHandled(query.collections, tableNamesMap, componentByTableId)
	);
	return handledQueries.length;
}

/**
 * Builds the table-name index and the connected components for one call.
 * Both are computed once per call and shared by every query.
 */
function buildHandledQueriesContext(
	nodes: Node<TableData>[],
	edges: Edge[]
): {
	tableNamesMap: Map<string, Set<string>>;
	componentByTableId: Map<string, number>;
} {
	const tableNamesMap = getAllTableNames(nodes);
	const graph = buildConnectionGraph(nodes, edges);

	return {
		tableNamesMap,
		componentByTableId: computeComponentByTableId(graph),
	};
}

/**
 * Calculates, for each query, whether the current schema satisfies it
 * (all collections exist and are pairwise connected).
 * Mirrors calculateHandledQueriesPercentage but keeps a boolean per query.
 */
export function calculateHandledQueries(
	queries: Query[],
	nodes: Node<TableData>[],
	edges: Edge[]
): boolean[] {
	const { tableNamesMap, componentByTableId } = buildHandledQueriesContext(
		nodes,
		edges
	);

	return queries.map((query) =>
		isQueryFullyHandled(query.collections, tableNamesMap, componentByTableId)
	);
}

/**
 * Calculates the percentage of handled queries.
 *
 * There is no internal cache (see odd/tasks/optimize-metrics-calculation.md,
 * L10/L13): the callers decide when to recompute, so hashing nodes, edges and
 * queries here only added 12-15x the real computation on top of the compute.
 */
export function calculateHandledQueriesPercentage(
	queries: Query[],
	nodes: Node<TableData>[],
	edges: Edge[]
): number {
	const totalQueries = queries.length;

	if (totalQueries === 0) return 0;

	const { tableNamesMap, componentByTableId } = buildHandledQueriesContext(
		nodes,
		edges
	);
	const handledQueries = getHandledQueriesCount(
		queries,
		tableNamesMap,
		componentByTableId
	);

	const percentage = (handledQueries / totalQueries) * 100;

	return Math.round(percentage * 100) / 100;
}

