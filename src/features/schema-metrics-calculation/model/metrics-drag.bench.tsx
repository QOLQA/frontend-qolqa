import { bench, describe, vi } from "vitest";
import { act, renderHook } from "@testing-library/react";
import type { Edge, Node, NodeChange } from "@xyflow/react";
import type { TableData } from "@fsd/entities/solution";
import { useSolutionStore } from "@fsd/entities/solution";
import { useQueriesStore } from "@fsd/entities/query";
import {
	LARGE_SCHEMA_PRESET,
	buildLargeSchema,
} from "@fsd/entities/solution/lib/metrics/metrics.large-fixture";
import {
	useHandledQueries,
	useHandledQueriesPercentage,
	useStatisticsSummary,
} from "@fsd/features/schema-metrics-calculation";

/**
 * Drag benchmark: mounts the real hooks the canvas uses, seeds the real stores
 * with the large fixture and simulates a 60-frame drag of one table through the
 * store's own `onNodesChange` action (position changes with `dragging: true`).
 *
 * Recompute counting: the metrics module is mocked with `vi.mock` (hoisted, see
 * `vi.hoisted` below) and every exported metric function is wrapped in a
 * counter before calling the real implementation. That is the only reliable way
 * to count computations: spying on the module namespace object fails for ESM
 * live bindings, and the hook results are primitives (`number`) or fresh arrays
 * whose identity cannot distinguish "recomputed to the same value" from
 * "not recomputed".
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
		await importOriginal<
			typeof import("@fsd/entities/solution/lib/metrics")
		>();

	return {
		...actual,
		calculateMetricsSummary: (nodes: Node<TableData>[], edges: Edge[]) => {
			metricCalls.calculateMetricsSummary += 1;
			return actual.calculateMetricsSummary(nodes, edges);
		},
		getAccessPattern: (nodes: Node<TableData>[], edges: Edge[]) => {
			metricCalls.getAccessPattern += 1;
			return actual.getAccessPattern(nodes, edges);
		},
		getRecoveryCost: (nodes: Node<TableData>[], edges: Edge[]) => {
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
			edges: Edge[]
		) => {
			metricCalls.calculateHandledQueriesPercentage += 1;
			return actual.calculateHandledQueriesPercentage(queries, nodes, edges);
		},
		calculateHandledQueries: (
			queries: Parameters<typeof actual.calculateHandledQueries>[0],
			nodes: Node<TableData>[],
			edges: Edge[]
		) => {
			metricCalls.calculateHandledQueries += 1;
			return actual.calculateHandledQueries(queries, nodes, edges);
		},
	};
});

const DRAG_FRAMES = 60;

const schema = buildLargeSchema(LARGE_SCHEMA_PRESET);
const draggedNode = schema.nodes[0];

type MetricCallCounters = typeof metricCalls;

type MountedMetrics = {
	summary: ReturnType<typeof useStatisticsSummary>;
	percentage: ReturnType<typeof useHandledQueriesPercentage>;
	handled: ReturnType<typeof useHandledQueries>;
};

function seedStores(): void {
	useSolutionStore.setState({ nodes: schema.nodes, edges: schema.edges });
	useQueriesStore.setState({ queries: schema.queries });
}

function dragChanges(frame: number): NodeChange<Node<TableData>>[] {
	return [
		{
			id: draggedNode.id,
			type: "position",
			dragging: true,
			position: {
				x: draggedNode.position.x + frame * 4,
				y: draggedNode.position.y + frame * 3,
			},
		},
	];
}

function mountMetrics() {
	return renderHook(
		(): MountedMetrics => ({
			summary: useStatisticsSummary(),
			percentage: useHandledQueriesPercentage(),
			handled: useHandledQueries(),
		})
	);
}

function applyDragFrames(): void {
	for (let frame = 0; frame < DRAG_FRAMES; frame += 1) {
		act(() => {
			useSolutionStore.getState().onNodesChange(dragChanges(frame));
		});
	}
}

function snapshotCounters(): MetricCallCounters {
	return { ...metricCalls };
}

function resetCounters(): void {
	for (const key of Object.keys(metricCalls) as Array<keyof MetricCallCounters>) {
		metricCalls[key] = 0;
	}
}

function diffCounters(
	before: MetricCallCounters,
	after: MetricCallCounters
): { perMetric: MetricCallCounters; total: number } {
	const perMetric = Object.keys(after).reduce((accumulator, key) => {
		const metric = key as keyof MetricCallCounters;
		accumulator[metric] = after[metric] - before[metric];
		return accumulator;
	}, {} as MetricCallCounters);

	return {
		perMetric,
		total: Object.values(perMetric).reduce((sum, value) => sum + value, 0),
	};
}

/**
 * Runs the exact same simulation once and measures how many metric
 * computations it triggers (mount render excluded, frames included).
 */
function measureRecomputeCount(): {
	perMetric: MetricCallCounters;
	total: number;
} {
	seedStores();
	resetCounters();

	const { unmount } = mountMetrics();
	const afterMount = snapshotCounters();
	applyDragFrames();
	const afterDrag = snapshotCounters();
	unmount();

	return diffCounters(afterMount, afterDrag);
}

const dragRecomputeCount = measureRecomputeCount();
const recomputeSummary = `${dragRecomputeCount.total} metric calls in ${DRAG_FRAMES} frames (${Object.entries(
	dragRecomputeCount.perMetric
)
	.map(([metric, calls]) => `${metric}=${calls}`)
	.join(", ")})`;

describe("drag of one table over 60 frames (large preset)", () => {
	bench(`with the 3 metrics hooks mounted — ${recomputeSummary}`, () => {
		seedStores();
		const { unmount } = mountMetrics();
		applyDragFrames();
		unmount();
	});

	bench("store-only control (no metrics hook mounted)", () => {
		seedStores();
		applyDragFrames();
	});

	bench("seed stores + mount the 3 metrics hooks (no frames)", () => {
		seedStores();
		const { unmount } = mountMetrics();
		unmount();
	});
});
