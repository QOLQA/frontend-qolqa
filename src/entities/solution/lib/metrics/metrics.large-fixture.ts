import type { Edge, Node } from "@xyflow/react";
import type { Column, Query, TableData } from "@fsd/entities/solution";
import {
	createMockColumn,
	createMockEdge,
	createMockQuery,
	createMockTableData,
	createMockTableNode,
} from "./metrics.fixtures";

/**
 * Deterministic generator of a realistic LARGE schema, used only to measure the
 * cost of the metric calculations (see metrics.bench.ts and
 * metrics-drag.bench.tsx).
 *
 * No `Math.random()` anywhere: a fixed numeric pseudo-random sequence plus
 * index-driven loops make every preset reproducible run after run.
 */

export type LargeSchemaOptions = {
	/** Root collections (root nodes). */
	collections: number;
	/** Root collection columns: minimum / maximum (inclusive). */
	minColumns: number;
	maxColumns: number;
	/** FK relations between root collections. */
	edges: number;
	/** Queries over 2-4 collections. */
	queries: number;
	/** Maximum nesting depth of embedded tables (1 = one level below the root, 3 = three levels). */
	maxNestedDepth: number;
	/** Maximum number of nested tables per table at each level. */
	maxNestedPerTable: number;
	/** Trailing root collections left without any FK edge (keep components disjoint). */
	isolatedCollections: number;
};

export type LargeSchema = {
	nodes: Node<TableData>[];
	edges: Edge[];
	queries: Query[];
};

/** Realistic medium-large production-shaped schema. */
export const LARGE_SCHEMA_PRESET: LargeSchemaOptions = {
	collections: 60,
	minColumns: 6,
	maxColumns: 10,
	edges: 80,
	queries: 40,
	maxNestedDepth: 3,
	maxNestedPerTable: 3,
	isolatedCollections: 9,
};

/** Same shape, ~10 collections, to compare how the cost scales. */
export const SMALL_SCHEMA_PRESET: LargeSchemaOptions = {
	...LARGE_SCHEMA_PRESET,
	collections: 10,
	edges: 12,
	queries: 8,
	isolatedCollections: 2,
};

const ROOT_NAME_POOL = [
	"users",
	"orders",
	"products",
	"invoices",
	"payments",
	"shipments",
	"categories",
	"reviews",
	"carts",
	"coupons",
	"addresses",
	"accounts",
	"sessions",
	"events",
	"audits",
];

const NESTED_NAME_POOL = ["items", "metadata", "tags", "history"];

const COLUMN_NAME_POOL = [
	"id",
	"created_at",
	"updated_at",
	"name",
	"email",
	"status",
	"total",
	"currency",
	"description",
	"quantity",
	"price",
	"owner_id",
	"payload",
	"notes",
	"score",
];

const SCALAR_TYPES = ["VARCHAR", "INT", "TIMESTAMP", "BOOLEAN", "NUMERIC"];

const COMPLEX_TYPES = ["TEXT[]", "INT[]", "JSON[]"];

/** Fixed LCG (Park-Miller): reproducible pseudo-random sequence without Math.random. */
function createSequence(seed: number): () => number {
	let state = seed % 2147483647;
	if (state <= 0) state += 2147483646;

	return () => {
		state = (state * 16807) % 2147483647;
		return (state - 1) / 2147483646;
	};
}

function pickIndex(next: () => number, length: number): number {
	return Math.floor(next() * length) % length;
}

type ColumnOptions = {
	scope: "root" | "nested";
	depth: number;
};

function buildColumns(
	tableId: string,
	count: number,
	next: () => number,
	{ scope, depth }: ColumnOptions
): Column[] {
	const columns: Column[] = [];

	for (let index = 0; index < count; index += 1) {
		const name = COLUMN_NAME_POOL[(index + pickIndex(next, 3)) % COLUMN_NAME_POOL.length];
		const id = `${tableId}__col_${index}`;

		if (index === 0) {
			columns.push(createMockColumn(id, "id", "PRIMARY_KEY"));
			continue;
		}

		// Complex attributes (arrays) matter for recovery cost.
		if (index % 5 === 4) {
			columns.push(
				createMockColumn(
					id,
					name,
					COMPLEX_TYPES[pickIndex(next, COMPLEX_TYPES.length)]
				)
			);
			continue;
		}

		// Embedded tables usually carry their parent FK.
		if (scope === "nested" && depth === 1 && index === 1) {
			columns.push(createMockColumn(id, "parent_id", "FOREIGN_KEY"));
			continue;
		}

		columns.push(
			createMockColumn(
				id,
				name,
				SCALAR_TYPES[pickIndex(next, SCALAR_TYPES.length)]
			)
		);
	}

	return columns;
}

function buildNestedTables(
	parent: TableData,
	next: () => number,
	depth: number,
	maxDepth: number,
	maxNestedPerTable: number
): TableData[] {
	if (depth > maxDepth) return [];

	// Only some tables embed documents, like real models.
	if (next() < 0.35) return [];

	const count = 1 + (pickIndex(next, maxNestedPerTable) % maxNestedPerTable);
	const nestedTables: TableData[] = [];

	for (let index = 0; index < count; index += 1) {
		const label = NESTED_NAME_POOL[(depth + index) % NESTED_NAME_POOL.length];
		const nestedId = `${parent.id}__${label}_${index}`;
		const columns = buildColumns(nestedId, 3 + pickIndex(next, 3), next, {
			scope: "nested",
			depth,
		});

		const nested = createMockTableData(nestedId, {
			label,
			columns,
			nestedTables: [],
		});

		nested.nestedTables = buildNestedTables(
			nested,
			next,
			depth + 1,
			maxDepth,
			maxNestedPerTable
		);

		nestedTables.push(nested);
	}

	return nestedTables;
}

function uniqueCollections(collections: string[]): string[] {
	return Array.from(new Set(collections));
}

export function buildLargeSchema(
	overrides: Partial<LargeSchemaOptions> = {}
): LargeSchema {
	const options: LargeSchemaOptions = { ...LARGE_SCHEMA_PRESET, ...overrides };
	const next = createSequence(1499 + options.collections);

	const connectedCollections = Math.max(
		2,
		options.collections - options.isolatedCollections
	);

	const nodes: Node<TableData>[] = [];
	const rootLabels: string[] = [];
	const nestedLabelsByRoot: string[][] = [];

	for (let index = 0; index < options.collections; index += 1) {
		const id = `collection_${index}`;
		const poolName = ROOT_NAME_POOL[index % ROOT_NAME_POOL.length];
		const label = `${poolName}_${index}`;
		const columnCount =
			options.minColumns +
			(pickIndex(next, options.maxColumns - options.minColumns + 1) %
				(options.maxColumns - options.minColumns + 1));

		const root = createMockTableData(id, {
			label,
			columns: buildColumns(id, columnCount, next, {
				scope: "root",
				depth: 0,
			}),
		});

		root.nestedTables = buildNestedTables(
			root,
			next,
			1,
			options.maxNestedDepth,
			options.maxNestedPerTable
		);

		const node = createMockTableNode(id, root);
		node.position = {
			x: (index % 10) * 320,
			y: Math.floor(index / 10) * 240,
		};

		nodes.push(node);
		rootLabels.push(label);
		nestedLabelsByRoot.push(
			(root.nestedTables ?? []).map((nested) => nested.label)
		);
	}

	const edges: Edge[] = [];
	const seenPairs = new Set<string>();

	for (let index = 0; edges.length < options.edges && index < options.edges * 4; index += 1) {
		const sourceIndex = index % connectedCollections;
		const offset = 1 + ((index * 7) % Math.max(1, connectedCollections - 1));
		const targetIndex = (sourceIndex + offset) % connectedCollections;

		if (sourceIndex === targetIndex) continue;

		const source = `collection_${sourceIndex}`;
		const target = `collection_${targetIndex}`;
		const pairKey = `${source}->${target}`;

		if (seenPairs.has(pairKey)) continue;
		seenPairs.add(pairKey);
		edges.push(createMockEdge(source, target));
	}

	const queries: Query[] = [];

	for (let index = 0; index < options.queries; index += 1) {
		const kind = index % 4;

		if (kind === 1 && edges.length > 0) {
			// Satisfiable: two collections joined by a FK relation.
			const edge = edges[index % edges.length];
			const collections = uniqueCollections([
				rootLabels[Number(edge.source.replace("collection_", ""))],
				rootLabels[Number(edge.target.replace("collection_", ""))],
			]);
			queries.push(createMockQuery(`query_${index}`, collections));
			continue;
		}

		if (kind === 3 && edges.length > 0) {
			// Satisfiable: collection + its embedded tables + related collection.
			const edge = edges[(index * 3) % edges.length];
			const sourceIndex = Number(edge.source.replace("collection_", ""));
			const targetIndex = Number(edge.target.replace("collection_", ""));
			const collections = uniqueCollections([
				rootLabels[sourceIndex],
				...nestedLabelsByRoot[sourceIndex].slice(0, 1),
				rootLabels[targetIndex],
			]).slice(0, 4);
			queries.push(createMockQuery(`query_${index}`, collections));
			continue;
		}

		if (kind === 2 && options.isolatedCollections > 0) {
			// Not satisfiable: one isolated collection (no FK path to the rest).
			const isolatedIndex = connectedCollections + (index % options.isolatedCollections);
			const collections = uniqueCollections([
				rootLabels[isolatedIndex % rootLabels.length],
				rootLabels[index % rootLabels.length],
			]);
			queries.push(createMockQuery(`query_${index}`, collections));
			continue;
		}

		// Not satisfiable: names a collection that does not exist.
		const collections = uniqueCollections([
			`missing_collection_${index}`,
			rootLabels[index % rootLabels.length],
		]);
		queries.push(createMockQuery(`query_${index}`, collections));
	}

	return { nodes, edges, queries };
}

/**
 * Returns a new nodes array with new node objects and new positions, but the
 * very same `data` references. This is exactly the shape the store produces on
 * every drag frame (`applyNodeChanges` with `dragging: true`), so the metric
 * caches see a new array and a new node identity but an unchanged structure.
 */
export function withMovedPositions(
	nodes: Node<TableData>[],
	frame: number
): Node<TableData>[] {
	return nodes.map((node, index) => ({
		...node,
		position: {
			x: node.position.x + frame,
			y: node.position.y + (index % 7),
		},
	}));
}

/**
 * Returns a new nodes array whose structure really changed (one column added to
 * the first collection). Used to force a cache miss so the benchmark measures
 * hashing + computing instead of only hashing.
 */
export function withStructuralEdit(
	nodes: Node<TableData>[],
	edit: number
): Node<TableData>[] {
	return nodes.map((node, index) => {
		if (index !== 0) return node;

		const columns = [
			...node.data.columns,
			createMockColumn(
				`${node.data.id}__benchcol_${edit}`,
				`bench_column_${edit}`,
				"VARCHAR"
			),
		];

		return {
			...node,
			position: node.position,
			data: { ...node.data, columns },
		};
	});
}
