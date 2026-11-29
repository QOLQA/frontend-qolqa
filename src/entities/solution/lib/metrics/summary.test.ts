import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Edge, Node } from "@xyflow/react";
import type { TableData } from "@fsd/entities/solution";
import { calculateMetricsSummary } from "./summary";
import { getAccessPattern } from "./accessPattern";
import { getRecoveryCost } from "./recoveryCost";
import { getRedundancyMetrics } from "./redundancy";
import {
	createMockEdge,
	createMockTableData,
	createMockTableNode,
} from "./metrics.fixtures";
import {
	LARGE_SCHEMA_PRESET,
	SMALL_SCHEMA_PRESET,
	buildLargeSchema,
} from "./metrics.large-fixture";

const SMALL_SCHEMA = buildLargeSchema(SMALL_SCHEMA_PRESET);

/**
 * The one-pass summary must return exactly the three metric values the app
 * already shows, while computing the access pattern once instead of twice
 * (the recovery cost reuses it instead of recomputing it).
 *
 * Counting uses a hoisted `vi.mock` counter on `./accessPattern`, the technique
 * of `metrics-recompute.test.tsx`: spying on the module namespace object does
 * not work for ESM live bindings.
 */

const accessPatternCalls = vi.hoisted(() => ({ count: 0 }));

vi.mock("./accessPattern", async (importOriginal) => {
	const actual = await importOriginal<typeof import("./accessPattern")>();

	return {
		...actual,
		calculateAccessPatternPure: (
			nodes: Node<TableData>[],
			edges: Edge[]
		) => {
			accessPatternCalls.count += 1;
			return actual.calculateAccessPatternPure(nodes, edges);
		},
	};
});

type Graph = {
	nodes: Node<TableData>[];
	edges: Edge[];
};

/** The three independent values the summary must reproduce. */
function expectedMetrics({ nodes, edges }: Graph): {
	accessPattern: number;
	recoveryCost: number;
	redundancy: number;
} {
	return {
		accessPattern: getAccessPattern(nodes, edges),
		recoveryCost: getRecoveryCost(nodes, edges),
		redundancy: getRedundancyMetrics(nodes),
	};
}

const nested = createMockTableData("order_items", {
	label: "order_items",
	columns: [{ id: "ni1", name: "product_id", type: "VARCHAR" }],
});

const graphs: Array<{ name: string; graph: Graph }> = [
	{
		name: "una colección con 2 columnas simples y sin relaciones",
		graph: {
			nodes: [
				createMockTableNode("users", {
					columns: [
						{ id: "c1", name: "id", type: "PRIMARY_KEY" },
						{ id: "c2", name: "name", type: "VARCHAR" },
					],
				}),
			],
			edges: [],
		},
	},
	{
		name: "2 colecciones referenciadas con 1 columna cada una",
		graph: {
			nodes: [
				createMockTableNode("users", {
					columns: [{ id: "c1", name: "id", type: "PRIMARY_KEY" }],
				}),
				createMockTableNode("orders", {
					columns: [{ id: "c1", name: "id", type: "PRIMARY_KEY" }],
				}),
			],
			edges: [createMockEdge("users", "orders")],
		},
	},
	{
		name: "esquema embebido con una nested table",
		graph: {
			nodes: [
				createMockTableNode("orders", {
					columns: [{ id: "c1", name: "order_id", type: "PRIMARY_KEY" }],
					nestedTables: [nested],
				}),
			],
			edges: [],
		},
	},
	{
		name: "atributo complejo (array) contado como nested, no como atributo simple",
		graph: {
			nodes: [
				createMockTableNode("products", {
					columns: [
						{ id: "c1", name: "id", type: "PRIMARY_KEY" },
						{ id: "c2", name: "tags", type: "VARCHAR[]" },
					],
				}),
			],
			edges: [],
		},
	},
	{
		name: "nombres de tabla duplicados (redundancia > 0)",
		graph: {
			nodes: [
				createMockTableNode("users_a", { label: "users" }),
				createMockTableNode("users_b", { label: "users" }),
			],
			edges: [createMockEdge("users_a", "users_b")],
		},
	},
	{
		name: "preset pequeño del fixture grande (10 colecciones)",
		graph: { nodes: SMALL_SCHEMA.nodes, edges: SMALL_SCHEMA.edges },
	},
];

beforeEach(() => {
	accessPatternCalls.count = 0;
});

describe("calculateMetricsSummary", () => {
	it.each(graphs)(
		"devuelve los tres valores existentes sin cambios: $name",
		({ graph }) => {
			expect(calculateMetricsSummary(graph.nodes, graph.edges)).toEqual(
				expectedMetrics(graph)
			);
		}
	);

	it("devuelve los tres valores existentes sin cambios en el preset grande", () => {
		const schema = buildLargeSchema(LARGE_SCHEMA_PRESET);

		const summary = calculateMetricsSummary(schema.nodes, schema.edges);

		expect(summary).toEqual({
			accessPattern: getAccessPattern(schema.nodes, schema.edges),
			recoveryCost: getRecoveryCost(schema.nodes, schema.edges),
			redundancy: getRedundancyMetrics(schema.nodes),
		});
		// The large preset is not a zero-case, so equality is a real statement.
		expect(summary.accessPattern).toBeGreaterThan(0);
		expect(summary.recoveryCost).toBeGreaterThan(0);
	});

	it("grafo vacío devuelve 0 en las tres métricas", () => {
		expect(calculateMetricsSummary([], [])).toEqual({
			accessPattern: 0,
			recoveryCost: 0,
			redundancy: 0,
		});
	});

	it("calcula el access pattern exactamente una vez por resumen", () => {
		accessPatternCalls.count = 0;

		calculateMetricsSummary(SMALL_SCHEMA.nodes, SMALL_SCHEMA.edges);
		expect(accessPatternCalls.count).toBe(1);

		calculateMetricsSummary(SMALL_SCHEMA.nodes, SMALL_SCHEMA.edges);
		expect(accessPatternCalls.count).toBe(2);
	});

	it("calcula el access pattern una vez también en el grafo vacío", () => {
		accessPatternCalls.count = 0;

		calculateMetricsSummary([], []);

		expect(accessPatternCalls.count).toBe(1);
	});

	it("el wrapper getRecoveryCost también calcula el access pattern una sola vez", () => {
		accessPatternCalls.count = 0;

		getRecoveryCost(SMALL_SCHEMA.nodes, SMALL_SCHEMA.edges);

		expect(accessPatternCalls.count).toBe(1);
	});

	it("no depende de lo calculado antes para otro esquema", () => {
		const conRelacion = {
			nodes: [
				createMockTableNode("users", {
					columns: [{ id: "c1", name: "id", type: "PRIMARY_KEY" }],
				}),
				createMockTableNode("orders", {
					columns: [{ id: "c1", name: "id", type: "PRIMARY_KEY" }],
				}),
			],
			edges: [createMockEdge("users", "orders")],
		};
		const vacio: Graph = { nodes: [], edges: [] };

		const primero = calculateMetricsSummary(conRelacion.nodes, conRelacion.edges);
		calculateMetricsSummary(vacio.nodes, vacio.edges);

		expect(calculateMetricsSummary(conRelacion.nodes, conRelacion.edges)).toEqual(
			primero
		);
		expect(primero).toEqual(expectedMetrics(conRelacion));
	});
});
