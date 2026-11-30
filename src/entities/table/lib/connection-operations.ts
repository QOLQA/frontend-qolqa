import type { Edge, Node } from "@xyflow/react";
import type { TableData } from "@fsd/entities/solution";

export const existsConnection = (
	sourceTable: TableData,
	targetTable: TableData
) => {
	const sourceColumns = sourceTable.columns.map((col) => col.name);
	const targetColumns = targetTable.columns.map((col) => col.name);

	// Check for exact match: column name must be exactly "{tableName}_id"
	const targetForeignKeyName = `${targetTable.label}_id`;
	const sourceForeignKeyName = `${sourceTable.label}_id`;

	const sourceHasTarget = sourceColumns.includes(targetForeignKeyName);
	const targetHasSource = targetColumns.includes(sourceForeignKeyName);

	return sourceHasTarget || targetHasSource;
};

export const getNextAvailableSubmodelIndex = (nodes: Node<TableData>[]) => {
	if (!nodes || nodes.length === 0) return 0;

	const existingIndices = nodes.map((node) => node.data.submodelIndex ?? 0);
	const maxIndex =
		existingIndices.length > 0 ? Math.max(...existingIndices) : -1;
	return maxIndex + 1;
};

export const updateNestedSubmodelIndex = (
	sourceSubmodelIndex: number,
	tables: TableData[] | undefined
): TableData[] | undefined => {
	return tables?.map((table) => ({
		...table,
		submodelIndex: sourceSubmodelIndex,
		nestedTables: updateNestedSubmodelIndex(
			sourceSubmodelIndex,
			table.nestedTables
		),
	}));
};

export const updateSubmodelIndexInTable = (
	sourceSubmodelIndex: number,
	node: Node<TableData>
): Node<TableData> => {
	return {
		...node,
		data: {
			...node.data,
			submodelIndex: sourceSubmodelIndex,
			nestedTables: node.data.nestedTables?.map((table) => {
				return {
					...table,
					submodelIndex: sourceSubmodelIndex,
					nestedTables: updateNestedSubmodelIndex(
						sourceSubmodelIndex,
						table.nestedTables
					),
				};
			}),
		},
	};
};

/**
 * Nodes to replace in one store write, keyed by node id.
 */
export type SubmodelIndexUpdates = Map<string, Node<TableData>>;

/**
 * One connected component of the diagram must adopt a submodel index.
 *
 * - `submodelIndex`: the component of `nodeId` adopts this exact index (connect
 *   keeps the target's index for the merged component).
 * - `freshIndex`: the component of `nodeId` gets an index no other component
 *   uses (disconnect and node removal must give the detached group its own
 *   color without stealing an index that is already taken).
 *
 * The first assignment for a component wins; later assignments that resolve to
 * the same component are ignored, so passing every neighbour of a removed node
 * is safe.
 */
export type SubmodelIndexAssignment =
	| { nodeId: string; submodelIndex: number }
	| { nodeId: string; freshIndex: true };

type Components = {
	/** Node id → id of the component it belongs to. */
	componentOf: Map<string, string>;
	/** Component id → its node ids, in node order. */
	nodeIdsByComponent: Map<string, string[]>;
};

/**
 * Connected components of `nodes` over `edges`, computed in one pass.
 *
 * Edges whose endpoints are not both in `nodes` are ignored: callers pass the
 * final graph, which no longer contains the removed node.
 */
const collectComponents = (
	nodes: Node<TableData>[],
	edges: Edge[]
): Components => {
	const parent = new Map<string, string>();
	for (const node of nodes) parent.set(node.id, node.id);

	const findRoot = (id: string): string => {
		let root = id;
		let parentId = parent.get(root);
		while (parentId !== undefined && parentId !== root) {
			root = parentId;
			parentId = parent.get(root);
		}
		let current = id;
		while (current !== root) {
			const next = parent.get(current);
			if (next === undefined) break;
			parent.set(current, root);
			current = next;
		}
		return root;
	};

	for (const edge of edges) {
		if (!parent.has(edge.source) || !parent.has(edge.target)) continue;
		const sourceRoot = findRoot(edge.source);
		const targetRoot = findRoot(edge.target);
		if (sourceRoot !== targetRoot) parent.set(sourceRoot, targetRoot);
	}

	const componentOf = new Map<string, string>();
	const nodeIdsByComponent = new Map<string, string[]>();
	for (const node of nodes) {
		const root = findRoot(node.id);
		componentOf.set(node.id, root);
		const nodeIds = nodeIdsByComponent.get(root);
		if (nodeIds) nodeIds.push(node.id);
		else nodeIdsByComponent.set(root, [node.id]);
	}

	return { componentOf, nodeIdsByComponent };
};

/** True when the table or any of its nested tables does not carry `submodelIndex`. */
const needsSubmodelIndex = (
	table: TableData,
	submodelIndex: number
): boolean => {
	if (table.submodelIndex !== submodelIndex) return true;
	return (
		table.nestedTables?.some((nested) =>
			needsSubmodelIndex(nested, submodelIndex)
		) ?? false
	);
};

const withSubmodelIndex = (
	node: Node<TableData>,
	submodelIndex: number
): Node<TableData> =>
	needsSubmodelIndex(node.data, submodelIndex)
		? updateSubmodelIndexInTable(submodelIndex, node)
		: node;

/**
 * Every `submodelIndex` write one connect / disconnect / removal operation
 * needs, computed from the final graph in a single component pass.
 *
 * Only nodes whose index (or a nested table's index) actually changes are in the
 * returned map, so the caller can hand it straight to `editNodes`. Fresh
 * indexes never collide with an index another component is using.
 */
export const collectSubmodelIndexUpdates = (
	nodes: Node<TableData>[],
	edges: Edge[],
	assignments: SubmodelIndexAssignment[]
): SubmodelIndexUpdates => {
	const updates: SubmodelIndexUpdates = new Map();
	if (nodes.length === 0) return updates;

	const { componentOf, nodeIdsByComponent } = collectComponents(nodes, edges);
	const nodeById = new Map(nodes.map((node) => [node.id, node] as const));

	// Resolve every assignment to its component; the first one for a component
	// wins so a duplicated anchor cannot rewrite the same group twice.
	const explicitIndexByComponent = new Map<string, number>();
	const freshComponents = new Set<string>();
	for (const assignment of assignments) {
		const componentId = componentOf.get(assignment.nodeId);
		if (componentId === undefined) continue;
		if (explicitIndexByComponent.has(componentId)) continue;
		if (freshComponents.has(componentId)) continue;
		if ("freshIndex" in assignment) freshComponents.add(componentId);
		else explicitIndexByComponent.set(componentId, assignment.submodelIndex);
	}

	// A fresh index must not be taken: start after every index still in use by a
	// component that keeps its own. When every component is reassigned, keep
	// numbering after the highest index in the diagram.
	const assignedComponents = new Set([
		...explicitIndexByComponent.keys(),
		...freshComponents,
	]);
	const usedIndexes: number[] = [];
	for (const node of nodes) {
		const componentId = componentOf.get(node.id);
		if (componentId === undefined || assignedComponents.has(componentId)) {
			continue;
		}
		usedIndexes.push(node.data.submodelIndex ?? 0);
	}
	let nextFreshIndex =
		usedIndexes.length === 0
			? getNextAvailableSubmodelIndex(nodes)
			: usedIndexes.reduce((max, index) => (index > max ? index : max), 0) + 1;

	for (const [componentId, nodeIds] of nodeIdsByComponent) {
		const explicitIndex = explicitIndexByComponent.get(componentId);
		if (explicitIndex === undefined && !freshComponents.has(componentId)) {
			continue;
		}
		const submodelIndex = explicitIndex ?? nextFreshIndex++;

		for (const nodeId of nodeIds) {
			const node = nodeById.get(nodeId);
			if (!node) continue;
			const updated = withSubmodelIndex(node, submodelIndex);
			if (updated !== node) updates.set(nodeId, updated);
		}
	}

	return updates;
};
