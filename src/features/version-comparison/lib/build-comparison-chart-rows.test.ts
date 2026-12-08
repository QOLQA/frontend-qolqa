import { describe, expect, it } from "vitest";
import type { VersionFrontend } from "@fsd/entities/solution";
import {
	createMockEdge,
	createMockQuery,
	createMockTableData,
	createMockTableNode,
} from "@fsd/entities/solution/lib/metrics/metrics.fixtures";
import { buildComparisonChartRows } from "./build-comparison-chart-rows";

/**
 * `buildComparisonChartRows` is the row builder the comparison page runs on the
 * server (T5). Its expected rows are the ones the client hook produced before
 * the move, so the values the dashboard renders do not change: same fixtures,
 * same expectations as `use-comparison-chart-data.test.ts`.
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

describe("buildComparisonChartRows", () => {
	it("returns the metrics rows of every version and of every submodel", () => {
		const { metricsChartData } = buildComparisonChartRows(
			[wholeVersion, emptyVersion],
			queries,
		);

		expect(metricsChartData).toEqual([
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

	it("returns the completude rows of every version and of every submodel", () => {
		const { completudeChartData } = buildComparisonChartRows(
			[wholeVersion, emptyVersion],
			queries,
		);

		expect(completudeChartData).toEqual([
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

	it("reports 0 completude when the solution has no queries", () => {
		const { completudeChartData } = buildComparisonChartRows([wholeVersion], []);

		expect(completudeChartData).toEqual([
			{
				schema: "Modelo A",
				completude: 0,
				submodels: [
					{ schema: "e1", submodelIndex: 0, completude: 0 },
					{ schema: "e2", submodelIndex: 1, completude: 0 },
				],
			},
		]);
	});

	it("returns empty chart data when the solution has no saved versions", () => {
		expect(buildComparisonChartRows([], queries)).toEqual({
			metricsChartData: [],
			completudeChartData: [],
		});
	});

	it("omits the completude rows when the queries are unavailable", () => {
		const withQueries = buildComparisonChartRows(
			[wholeVersion, emptyVersion],
			queries,
		);
		const withoutQueries = buildComparisonChartRows(
			[wholeVersion, emptyVersion],
			null,
		);

		// Las métricas del modelo no dependen de las consultas.
		expect(withoutQueries.metricsChartData).toEqual(withQueries.metricsChartData);
		// Un `null` explícito distingue "no se pudo leer" de "0% de consultas".
		expect(withoutQueries.completudeChartData).toBeNull();
	});
});
