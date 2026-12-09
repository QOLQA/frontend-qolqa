import { describe, expect, it } from "vitest";
import { act, renderHook } from "@testing-library/react";
import type { VersionFrontend } from "@fsd/entities/solution";
import {
	createMockEdge,
	createMockQuery,
	createMockTableData,
	createMockTableNode,
} from "@fsd/entities/solution/lib/metrics/metrics.fixtures";
import { buildComparisonChartRows } from "../lib/build-comparison-chart-rows";
import { useComparisonChartData } from "./use-comparison-chart-data";

/**
 * The comparison dashboard reads the three schema metrics per version and per
 * submodel. Moving their computation into the one-pass summary must not change
 * a single value of the rows it renders.
 *
 * Since T5 those rows are computed in the comparison page loader and handed to
 * the hook, so the hook receives them instead of reading the stores; the
 * expected values below are the same ones it produced before the move.
 */

const nestedOrderItems = createMockTableData("order_items", {
	label: "order_items",
	columns: [{ id: "n1", name: "product_id", type: "VARCHAR" }],
});

/** Whole version: 3 root collections, 2 edges, one of them crossing submodels. */
const wholeVersion: VersionFrontend = {
	_id: "version_1",
	description: "Modelo A",
	solution_id: "solution_1",
	nodes: [
		createMockTableNode("users", {
			submodelIndex: 0,
			columns: [{ id: "c1", name: "id", type: "PRIMARY_KEY" }],
		}),
		createMockTableNode("orders", {
			submodelIndex: 0,
			columns: [{ id: "c2", name: "id", type: "PRIMARY_KEY" }],
			nestedTables: [nestedOrderItems],
		}),
		createMockTableNode("audit", {
			submodelIndex: 1,
			columns: [
				{ id: "c3", name: "id", type: "PRIMARY_KEY" },
				{ id: "c4", name: "created_at", type: "TIMESTAMP" },
			],
		}),
	],
	edges: [
		createMockEdge("users", "orders"),
		// Crosses submodels 0 and 1, so it is not an edge of any submodel graph.
		createMockEdge("orders", "audit"),
	],
};

const emptyVersion: VersionFrontend = {
	_id: "version_2",
	description: "Modelo B",
	solution_id: "solution_1",
	nodes: [],
	edges: [],
};

const queries = [
	createMockQuery("q1", ["users", "orders"]),
	createMockQuery("q2", ["audit"]),
	createMockQuery("q3", ["missing_collection"]),
];

/** Rows as the comparison page loader builds them for these versions/queries. */
function renderComparisonChartData() {
	const rows = buildComparisonChartRows([wholeVersion, emptyVersion], queries);
	return renderHook(() => useComparisonChartData(rows));
}

describe("useComparisonChartData", () => {
	it("keeps the metrics rows of every version and of every submodel", () => {
		const { result } = renderComparisonChartData();

		expect(result.current.metricsChartData).toEqual([
			{
				schema: "Modelo A",
				// Nodos raíz: 1 nivel de anidamiento (1*0.4) + máximo 2 relaciones (2*0.6).
				access_pattern: 1.6,
				// 5 columnas simples (incluye la de la nested) * 0.51 + 1 nested * 0.49 + AP.
				recovery_cost: 4.64,
				redundancy: 0,
				submodels: [
					{
						schema: "e1",
						submodelIndex: 0,
						// 1 nivel de anidamiento (1*0.4) + 1 relación del submodelo (1*0.6).
						access_pattern: 1,
						// 3 columnas simples del submodelo + 1 nested + AP.
						recovery_cost: 3.02,
						redundancy: 0,
					},
					{
						schema: "e2",
						submodelIndex: 1,
						access_pattern: 0,
						recovery_cost: 1.02,
						redundancy: 0,
					},
				],
			},
			{
				schema: "Modelo B",
				access_pattern: 0,
				recovery_cost: 0,
				redundancy: 0,
				submodels: undefined,
			},
		]);
	});

	it("keeps the completude rows unchanged", () => {
		const { result } = renderComparisonChartData();

		expect(result.current.completudeChartData).toEqual([
			{
				schema: "Modelo A",
				// 2 de 3 consultas resueltas (q1 y q2); q3 pide una colección inexistente.
				completude: 66.67,
				submodels: [
					{
						schema: "e1",
						submodelIndex: 0,
						// Sólo q1 se resuelve dentro del submodelo 0.
						completude: 33.33,
					},
					{
						schema: "e2",
						submodelIndex: 1,
						// Sólo q2 se resuelve dentro del submodelo 1.
						completude: 33.33,
					},
				],
			},
			{ schema: "Modelo B", completude: 0, submodels: undefined },
		]);
	});

	it("keeps the filtered views in sync with the unfiltered ones", () => {
		const { result } = renderComparisonChartData();

		expect(result.current.filteredMetricsData).toEqual(
			result.current.metricsChartData
		);
		expect(result.current.filteredCompletudeData).toEqual(
			result.current.completudeChartData
		);
	});

	it("filters by the selected schemas", () => {
		const { result } = renderComparisonChartData();

		act(() => {
			result.current.setSelectedSchemas(["Modelo B"]);
		});

		expect(result.current.filteredMetricsData.map((row) => row.schema)).toEqual([
			"Modelo B",
		]);
	});

	it("reports the completude as unavailable and keeps the metrics when the loader could not read the queries", () => {
		const rows = buildComparisonChartRows([wholeVersion, emptyVersion], null);
		const { result } = renderHook(() => useComparisonChartData(rows));

		expect(result.current.completudeChartData).toBeNull();
		expect(result.current.filteredCompletudeData).toBeNull();
		expect(result.current.metricsChartData.map((row) => row.schema)).toEqual([
			"Modelo A",
			"Modelo B",
		]);
	});

	it("keeps reporting the completude as available when the loader read the queries", () => {
		const { result } = renderComparisonChartData();

		expect(result.current.completudeChartData).not.toBeNull();
		expect(result.current.filteredCompletudeData).not.toBeNull();
	});
});
