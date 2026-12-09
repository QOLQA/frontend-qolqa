import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, renderHook } from "@testing-library/react";
import type { Node } from "@xyflow/react";
import type { Query, TableData, VersionFrontend } from "@fsd/entities/solution";
import { useSolutionStore } from "@fsd/entities/solution";
import { useQueriesStore } from "@fsd/entities/query";
import {
	createMockEdge,
	createMockQuery,
	createMockTableNode,
} from "@fsd/entities/solution/lib/metrics/metrics.fixtures";
import type { ComparisonChartRows } from "../lib/build-comparison-chart-rows";
import { buildComparisonChartRows } from "../lib/build-comparison-chart-rows";
import { useComparisonChartData } from "./use-comparison-chart-data";

/**
 * The saved-version metrics are computed in the comparison page loader (T5), so
 * the dashboard hook must not recompute them: it only filters the rows it
 * receives. Counting uses the hoisted `vi.mock` + counter pattern of
 * `metrics-recompute.test.tsx`, because the row values are plain numbers whose
 * identity cannot prove a recomputation.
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
			edges: Parameters<typeof actual.calculateMetricsSummary>[1],
		) => {
			metricCalls.calculateMetricsSummary += 1;
			return actual.calculateMetricsSummary(nodes, edges);
		},
		calculateHandledQueriesPercentage: (
			queries: Parameters<typeof actual.calculateHandledQueriesPercentage>[0],
			nodes: Node<TableData>[],
			edges: Parameters<typeof actual.calculateHandledQueriesPercentage>[2],
		) => {
			metricCalls.calculateHandledQueriesPercentage += 1;
			return actual.calculateHandledQueriesPercentage(queries, nodes, edges);
		},
	};
});

const version: VersionFrontend = {
	_id: "version_1",
	description: "Modelo A",
	solution_id: "solution_1",
	nodes: [
		createMockTableNode("users", {
			submodelIndex: 0,
			columns: [{ id: "c1", name: "id", type: "PRIMARY_KEY" }],
		}),
		createMockTableNode("audit", {
			submodelIndex: 1,
			columns: [{ id: "c2", name: "id", type: "PRIMARY_KEY" }],
		}),
	],
	edges: [createMockEdge("users", "audit")],
};

const otherVersion: VersionFrontend = {
	_id: "version_2",
	description: "Modelo B",
	solution_id: "solution_1",
	nodes: [],
	edges: [],
};

const queries: Query[] = [createMockQuery("q1", ["users"])];

/** Rows as the loader computes them: once, before the dashboard mounts. */
function serverRows(): ComparisonChartRows {
	return buildComparisonChartRows([version, otherVersion], queries);
}

function resetCalls(): void {
	metricCalls.calculateMetricsSummary = 0;
	metricCalls.getAccessPattern = 0;
	metricCalls.getRecoveryCost = 0;
	metricCalls.getRedundancyMetrics = 0;
	metricCalls.calculateHandledQueriesPercentage = 0;
	metricCalls.calculateHandledQueries = 0;
}

beforeEach(() => {
	resetCalls();
	act(() => {
		useSolutionStore.setState({ versions: [], nodes: [], edges: [] });
		useQueriesStore.setState({ queries: [] });
	});
});

describe("useComparisonChartData with precomputed rows", () => {
	it("renders the rows it receives without recomputing any metric", () => {
		const rows = serverRows();
		resetCalls();

		const { result } = renderHook(() => useComparisonChartData(rows));

		expect(metricCalls).toEqual({
			calculateMetricsSummary: 0,
			getAccessPattern: 0,
			getRecoveryCost: 0,
			getRedundancyMetrics: 0,
			calculateHandledQueriesPercentage: 0,
			calculateHandledQueries: 0,
		});
		expect(result.current.metricsChartData).toEqual(rows.metricsChartData);
		expect(result.current.completudeChartData).toEqual(rows.completudeChartData);
	});

	it("does not recompute when the stores still hold the modeling data", () => {
		act(() => {
			useSolutionStore.setState({ versions: [version, otherVersion] });
			useQueriesStore.setState({ queries });
		});
		const rows = serverRows();
		resetCalls();

		const { result, rerender } = renderHook(() => useComparisonChartData(rows));
		rerender();

		expect(metricCalls.calculateMetricsSummary).toBe(0);
		expect(metricCalls.calculateHandledQueriesPercentage).toBe(0);
		expect(result.current.metricsChartData).toEqual(rows.metricsChartData);
	});

	it("keeps the filtered views in sync with the unfiltered ones", () => {
		const rows = serverRows();
		const { result } = renderHook(() => useComparisonChartData(rows));

		expect(result.current.filteredMetricsData).toEqual(
			result.current.metricsChartData,
		);
		expect(result.current.filteredCompletudeData).toEqual(
			result.current.completudeChartData,
		);
	});

	it("filters by the selected schemas", () => {
		const rows = serverRows();
		const { result } = renderHook(() => useComparisonChartData(rows));

		act(() => {
			result.current.setSelectedSchemas(["Modelo B"]);
		});

		expect(result.current.filteredMetricsData.map((row) => row.schema)).toEqual([
			"Modelo B",
		]);
		expect(
			result.current.filteredCompletudeData?.map((row) => row.schema),
		).toEqual(["Modelo B"]);
	});

	it("renders the server rows even when the stores are empty", () => {
		const rows = serverRows();
		const { result } = renderHook(() => useComparisonChartData(rows));

		expect(result.current.metricsChartData.map((row) => row.schema)).toEqual([
			"Modelo A",
			"Modelo B",
		]);
	});
});
