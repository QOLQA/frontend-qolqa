import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, renderHook } from "@testing-library/react";
import type { Node, NodeChange } from "@xyflow/react";
import type { StatType, TableData } from "@fsd/entities/solution";
import { useSolutionStore } from "@fsd/entities/solution";
import { useQueriesStore } from "@fsd/entities/query";
import {
	createMockColumn,
	createMockEdge,
	createMockQuery,
	createMockTableData,
	createMockTableNode,
} from "@fsd/entities/solution/lib/metrics/metrics.fixtures";
import {
	SMALL_SCHEMA_PRESET,
	buildLargeSchema,
	type LargeSchema,
} from "@fsd/entities/solution/lib/metrics/metrics.large-fixture";
import {
	useHandledQueries,
	useHandledQueriesPercentage,
	useStatisticsSummary,
} from "@fsd/features/schema-metrics-calculation";

/**
 * Recompute contract of the three metrics hooks (S2).
 *
 * Moving (position + `dragging: true`), selecting or resizing a table must not
 * recompute any metric; a structural edit (columns, nested tables, labels,
 * adding/removing a node, edges, queries) must recompute each metric exactly
 * once.
 *
 * Counting uses the same technique as `metrics-drag.bench.tsx`: the metrics
 * module is mocked with a hoisted `vi.mock` and every exported metric function
 * is wrapped in a counter. Spying on ESM namespace bindings does not work, and
 * the hook results are primitives / fresh arrays whose identity cannot prove a
 * recomputation.
 *
 * `useStatisticsSummary` computes access pattern, recovery cost and redundancy
 * through the one-pass `calculateMetricsSummary` (T3), so that summary is the
 * counted call for the three schema metrics and the individual functions stay
 * at 0 there. Counting them anyway keeps the distinction explicit: a summary
 * built from three separate calls would show up as 3 per-metric calls plus 0
 * summaries.
 */

const metricCalls = vi.hoisted(() => ({
	calculateMetricsSummary: 0,
	getAccessPattern: 0,
	getRecoveryCost: 0,
	getRedundancyMetrics: 0,
	calculateHandledQueriesPercentage: 0,
	calculateHandledQueries: 0,
}));

vi.mock("@fsd/entities/solution/lib/metrics", async (importOriginal) => {
	const actual =
		await importOriginal<typeof import("@fsd/entities/solution/lib/metrics")>();

	return {
		...actual,
		calculateMetricsSummary: (
			nodes: Node<TableData>[],
			edges: Parameters<typeof actual.calculateMetricsSummary>[1]
		) => {
			metricCalls.calculateMetricsSummary += 1;
			return actual.calculateMetricsSummary(nodes, edges);
		},
		getAccessPattern: (nodes: Node<TableData>[], edges: Parameters<
			typeof actual.getAccessPattern
		>[1]) => {
			metricCalls.getAccessPattern += 1;
			return actual.getAccessPattern(nodes, edges);
		},
		getRecoveryCost: (nodes: Node<TableData>[], edges: Parameters<
			typeof actual.getRecoveryCost
		>[1]) => {
			metricCalls.getRecoveryCost += 1;
			return actual.getRecoveryCost(nodes, edges);
		},
		getRedundancyMetrics: (nodes: Node<TableData>[]) => {
			metricCalls.getRedundancyMetrics += 1;
			return actual.getRedundancyMetrics(nodes);
		},
		calculateHandledQueriesPercentage: (
			queries: Parameters<typeof actual.calculateHandledQueriesPercentage>[0],
			nodes: Node<TableData>[],
			edges: Parameters<typeof actual.calculateHandledQueriesPercentage>[2]
		) => {
			metricCalls.calculateHandledQueriesPercentage += 1;
			return actual.calculateHandledQueriesPercentage(queries, nodes, edges);
		},
		calculateHandledQueries: (
			queries: Parameters<typeof actual.calculateHandledQueries>[0],
			nodes: Node<TableData>[],
			edges: Parameters<typeof actual.calculateHandledQueries>[2]
		) => {
			metricCalls.calculateHandledQueries += 1;
			return actual.calculateHandledQueries(queries, nodes, edges);
		},
	};
});

type MetricCounts = {
	calculateMetricsSummary: number;
	getAccessPattern: number;
	getRecoveryCost: number;
	getRedundancyMetrics: number;
	calculateHandledQueriesPercentage: number;
	calculateHandledQueries: number;
};

const NO_CALLS: MetricCounts = {
	calculateMetricsSummary: 0,
	getAccessPattern: 0,
	getRecoveryCost: 0,
	getRedundancyMetrics: 0,
	calculateHandledQueriesPercentage: 0,
	calculateHandledQueries: 0,
};

/**
 * A structural edit recomputes the three schema metrics once (one summary call)
 * and each query metric once.
 */
const ONE_CALL_EACH: MetricCounts = {
	calculateMetricsSummary: 1,
	getAccessPattern: 0,
	getRecoveryCost: 0,
	getRedundancyMetrics: 0,
	calculateHandledQueriesPercentage: 1,
	calculateHandledQueries: 1,
};

/** Queries are not an input of the three schema metrics, so they stay at 0. */
const QUERY_METRICS_ONLY: MetricCounts = {
	calculateMetricsSummary: 0,
	getAccessPattern: 0,
	getRecoveryCost: 0,
	getRedundancyMetrics: 0,
	calculateHandledQueriesPercentage: 1,
	calculateHandledQueries: 1,
};

const DRAGGED_NODE_ID = "collection_0";

let schema: LargeSchema;

function seedStores(): void {
	useSolutionStore.setState({ nodes: schema.nodes, edges: schema.edges });
	useQueriesStore.setState({ queries: schema.queries });
}

function resetCalls(): void {
	Object.assign(metricCalls, NO_CALLS);
}

function snapshotCalls(): MetricCounts {
	return { ...metricCalls };
}

function callsSince(snapshot: MetricCounts): MetricCounts {
	return {
		calculateMetricsSummary:
			metricCalls.calculateMetricsSummary - snapshot.calculateMetricsSummary,
		getAccessPattern: metricCalls.getAccessPattern - snapshot.getAccessPattern,
		getRecoveryCost: metricCalls.getRecoveryCost - snapshot.getRecoveryCost,
		getRedundancyMetrics:
			metricCalls.getRedundancyMetrics - snapshot.getRedundancyMetrics,
		calculateHandledQueriesPercentage:
			metricCalls.calculateHandledQueriesPercentage -
			snapshot.calculateHandledQueriesPercentage,
		calculateHandledQueries:
			metricCalls.calculateHandledQueries - snapshot.calculateHandledQueries,
	};
}

type MetricsValues = {
	summary: StatType[];
	percentage: number;
	handled: boolean[];
};

function useAllMetrics(): MetricsValues {
	return {
		summary: useStatisticsSummary(),
		percentage: useHandledQueriesPercentage(),
		handled: useHandledQueries(),
	};
}

function mountMetrics() {
	return renderHook(() => useAllMetrics());
}

function readValues(result: { current: MetricsValues }): MetricsValues {
	return {
		summary: result.current.summary,
		percentage: result.current.percentage,
		handled: result.current.handled,
	};
}

function applyNodeChange(change: NodeChange<Node<TableData>>): void {
	act(() => {
		useSolutionStore.getState().onNodesChange([change]);
	});
}

function getNode(nodeId: string): Node<TableData> {
	const node = useSolutionStore
		.getState()
		.nodes.find((candidate) => candidate.id === nodeId);
	if (!node) throw new Error(`node ${nodeId} is missing from the seeded store`);
	return node;
}

function editNodeData(
	nodeId: string,
	update: (data: TableData) => TableData
): void {
	const node = getNode(nodeId);

	act(() => {
		useSolutionStore
			.getState()
			.editNode(nodeId, { ...node, data: update(node.data) });
	});
}

beforeEach(() => {
	schema = buildLargeSchema(SMALL_SCHEMA_PRESET);
	seedStores();
	resetCalls();
});

describe("metrics hooks recomputation triggers", () => {
	it("does not recompute when a table is moved while dragging", () => {
		const nodesBefore = useSolutionStore.getState().nodes;
		const { result } = mountMetrics();
		const callsAfterMount = snapshotCalls();
		const valuesBefore = readValues(result);

		applyNodeChange({
			id: DRAGGED_NODE_ID,
			type: "position",
			dragging: true,
			position: { x: 480, y: 120 },
		});

		expect(callsSince(callsAfterMount)).toEqual(NO_CALLS);
		expect(readValues(result)).toEqual(valuesBefore);
		// The store really produced a new nodes array (the situation the old
		// hooks mistook for a structural change).
		const nodesAfter = useSolutionStore.getState().nodes;
		expect(nodesAfter).not.toBe(nodesBefore);
		expect(nodesAfter.find((node) => node.id === DRAGGED_NODE_ID)?.position).toEqual(
			{ x: 480, y: 120 }
		);
	});

	it("does not recompute when a table is selected", () => {
		const { result } = mountMetrics();
		const callsAfterMount = snapshotCalls();
		const valuesBefore = readValues(result);

		applyNodeChange({ id: DRAGGED_NODE_ID, type: "select", selected: true });

		expect(callsSince(callsAfterMount)).toEqual(NO_CALLS);
		expect(readValues(result)).toEqual(valuesBefore);
		expect(
			useSolutionStore
				.getState()
				.nodes.find((node) => node.id === DRAGGED_NODE_ID)?.selected
		).toBe(true);
	});

	it("does not recompute when a table is resized (dimensions change)", () => {
		const nodesBefore = useSolutionStore.getState().nodes;
		const { result } = mountMetrics();
		const callsAfterMount = snapshotCalls();
		const valuesBefore = readValues(result);

		applyNodeChange({
			id: DRAGGED_NODE_ID,
			type: "dimensions",
			dimensions: { width: 320, height: 240 },
			resizing: true,
		});

		expect(callsSince(callsAfterMount)).toEqual(NO_CALLS);
		expect(readValues(result)).toEqual(valuesBefore);
		expect(useSolutionStore.getState().nodes).not.toBe(nodesBefore);
	});

	it("keeps the same metric values through position, select and dimensions changes", () => {
		const { result } = mountMetrics();
		const mountedValues = readValues(result);

		applyNodeChange({
			id: DRAGGED_NODE_ID,
			type: "position",
			dragging: true,
			position: { x: 960, y: 480 },
		});
		expect(readValues(result)).toEqual(mountedValues);

		applyNodeChange({ id: DRAGGED_NODE_ID, type: "select", selected: true });
		expect(readValues(result)).toEqual(mountedValues);

		applyNodeChange({
			id: DRAGGED_NODE_ID,
			type: "dimensions",
			dimensions: { width: 400, height: 300 },
		});
		expect(readValues(result)).toEqual(mountedValues);

		// The seeded large fixture is not trivially empty, so equality is a real
		// statement about the metrics, not about a zero-case.
		expect(mountedValues.handled.length).toBeGreaterThan(0);
	});

	const structuralEdits: Array<{
		name: string;
		edit: () => void;
		expected: MetricCounts;
	}> = [
		{
			name: "a column added through editNode",
			expected: ONE_CALL_EACH,
			edit: () =>
				editNodeData(DRAGGED_NODE_ID, (data) => ({
					...data,
					columns: [
						...data.columns,
						createMockColumn(
							`${DRAGGED_NODE_ID}__col_new`,
							"new_column",
							"VARCHAR"
						),
					],
				})),
		},
		{
			name: "a nested table added through editNode",
			expected: ONE_CALL_EACH,
			edit: () =>
				editNodeData(DRAGGED_NODE_ID, (data) => ({
					...data,
					nestedTables: [
						...(data.nestedTables ?? []),
						createMockTableData(`${DRAGGED_NODE_ID}__nested_new`, {
							label: "nested_new",
						}),
					],
				})),
		},
		{
			name: "a table label renamed through editNode",
			expected: ONE_CALL_EACH,
			edit: () =>
				editNodeData(DRAGGED_NODE_ID, (data) => ({
					...data,
					label: "renamed_collection",
				})),
		},
		{
			name: "a node added",
			expected: ONE_CALL_EACH,
			edit: () => {
				const node = createMockTableNode("collection_extra", {
					label: "extra_collection",
				});
				act(() => {
					useSolutionStore.getState().addNode(node);
				});
			},
		},
		{
			name: "a node removed",
			expected: ONE_CALL_EACH,
			edit: () => {
				const lastNode = useSolutionStore.getState().nodes.at(-1);
				if (!lastNode) throw new Error("seeded store has no nodes");
				act(() => {
					useSolutionStore.getState().removeNode(lastNode.id);
				});
			},
		},
		{
			name: "an edge added",
			expected: ONE_CALL_EACH,
			edit: () => {
				act(() => {
					useSolutionStore
						.getState()
						.addEdge(createMockEdge(DRAGGED_NODE_ID, "collection_9"));
				});
			},
		},
		{
			name: "a query added",
			expected: QUERY_METRICS_ONLY,
			edit: () => {
				act(() => {
					useQueriesStore
						.getState()
						.addQuery(
							createMockQuery("query_extra", ["users_0", "orders_1"])
						);
				});
			},
		},
	];

	it.each(structuralEdits)(
		"recomputes each metric exactly once for a structural edit: $name",
		({ edit, expected }) => {
			mountMetrics();
			const callsAfterMount = snapshotCalls();

			edit();

			expect(callsSince(callsAfterMount)).toEqual(expected);
		}
	);
});
