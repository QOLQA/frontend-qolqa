import { describe, it, expect } from "vitest";
import type { Node } from "@xyflow/react";
import type { TableData } from "@fsd/entities/solution";
import {
	calculateHandledQueries,
	calculateHandledQueriesPercentage,
} from "./queries";
import {
	createMockTableNode,
	createMockEdge,
	createMockQuery,
	createMockTableData,
} from "./metrics.fixtures";

function buildNodes(tableDataList: TableData[]): Node<TableData>[] {
	return tableDataList.map((td) =>
		createMockTableNode(td.id, { ...td })
	);
}

describe("calculateHandledQueries (satisfacción por query)", () => {
	it("lista de queries vacía devuelve un array vacío", () => {
		const nodes = buildNodes([createMockTableData("users")]);
		expect(calculateHandledQueries([], nodes, [])).toEqual([]);
	});

	it("query cuyas colecciones existen y están conectadas: true", () => {
		const nodes = buildNodes([
			createMockTableData("users"),
			createMockTableData("orders"),
		]);
		const edges = [createMockEdge("users", "orders")];
		const queries = [createMockQuery("q1", ["users", "orders"])];
		expect(calculateHandledQueries(queries, nodes, edges)).toEqual([true]);
	});

	it("query que nombra una colección inexistente: false", () => {
		const nodes = buildNodes([createMockTableData("users")]);
		const queries = [createMockQuery("q1", ["inexistente"])];
		expect(calculateHandledQueries(queries, nodes, [])).toEqual([false]);
	});

	it("query con colecciones existentes pero no conectadas: false", () => {
		const nodes = buildNodes([
			createMockTableData("users"),
			createMockTableData("orders"),
		]);
		const queries = [createMockQuery("q1", ["users", "orders"])];
		expect(calculateHandledQueries(queries, nodes, [])).toEqual([false]);
	});

	it("lista mixta devuelve booleanos alineados al orden de entrada", () => {
		const nodes = buildNodes([
			createMockTableData("users"),
			createMockTableData("orders"),
			createMockTableData("products"),
		]);
		const edges = [createMockEdge("users", "orders")];
		const queries = [
			createMockQuery("q1", ["users", "orders"]), // true
			createMockQuery("q2", ["inexistente"]), // false
			createMockQuery("q3", ["products", "users"]), // false (sin camino)
			createMockQuery("q4", ["products"]), // true
		];
		expect(calculateHandledQueries(queries, nodes, edges)).toEqual([
			true,
			false,
			false,
			true,
		]);
	});

	it("tabla padre y su tabla anidada cuentan como conectadas: true", () => {
		const nodes = [
			createMockTableNode("orders", {
				nestedTables: [createMockTableData("order_items")],
			}),
		];
		const queries = [createMockQuery("q1", ["orders", "order_items"])];
		expect(calculateHandledQueries(queries, nodes, [])).toEqual([true]);
	});
});

describe("calculateHandledQueriesPercentage (C - completitud)", () => {
	it("lista de queries vacía devuelve 0 (división por cero controlada)", () => {
		const result = calculateHandledQueriesPercentage([], [], []);
		expect(result).toBeCloseTo(0, 4);
	});

	it("1 query con colección que existe: 100%", () => {
		const nodes = buildNodes([createMockTableData("users")]);
		const queries = [createMockQuery("q1", ["users"])];
		const result = calculateHandledQueriesPercentage(queries, nodes, []);
		expect(result).toBeCloseTo(100, 4);
	});

	it("1 query con colección que NO existe: 0%", () => {
		const nodes = buildNodes([createMockTableData("users")]);
		const queries = [createMockQuery("q1", ["inexistente"])];
		const result = calculateHandledQueriesPercentage(queries, nodes, []);
		expect(result).toBeCloseTo(0, 4);
	});

	it("2 queries, 1 manejada y 1 no manejada: 50%", () => {
		const nodes = buildNodes([
			createMockTableData("users"),
			createMockTableData("orders"),
		]);
		const edges = [createMockEdge("users", "orders")];
		const queries = [
			createMockQuery("q1", ["users", "orders"]), // manejada (conectadas por edge)
			createMockQuery("q2", ["inexistente"]), // no manejada
		];
		const result = calculateHandledQueriesPercentage(queries, nodes, edges);
		expect(result).toBeCloseTo(50, 4);
	});

	it("2 queries con 2 colecciones conectadas por edge: ambas manejadas, 100%", () => {
		const nodes = buildNodes([
			createMockTableData("users"),
			createMockTableData("orders"),
		]);
		const edges = [createMockEdge("users", "orders")];
		const queries = [
			createMockQuery("q1", ["users"]),
			createMockQuery("q2", ["orders"]),
		];
		const result = calculateHandledQueriesPercentage(queries, nodes, edges);
		expect(result).toBeCloseTo(100, 4);
	});

	it("2 colecciones NO conectadas: query no manejada, 0%", () => {
		const nodes = buildNodes([
			createMockTableData("users"),
			createMockTableData("orders"),
		]);
		// Sin edges: no hay camino entre users y orders
		const queries = [createMockQuery("q1", ["users", "orders"])];
		const result = calculateHandledQueriesPercentage(queries, nodes, []);
		expect(result).toBeCloseTo(0, 4);
	});

	it("query con nested table: la tabla anidada se considera existente", () => {
		const nested = createMockTableData("order_items");
		const nodes = buildNodes([
			createMockTableData("orders", { nestedTables: [nested] }),
		]);
		const queries = [createMockQuery("q1", ["order_items"])];
		const result = calculateHandledQueriesPercentage(queries, nodes, []);
		expect(result).toBeCloseTo(100, 4);
	});

	it("múltiples queries con mix de manejadas y no manejadas: porcentaje proporcional", () => {
		const nodes = buildNodes([
			createMockTableData("users"),
			createMockTableData("orders"),
			createMockTableData("products"),
		]);
		const edges = [createMockEdge("users", "orders")];
		const queries = [
			createMockQuery("q1", ["users"]), // manejada
			createMockQuery("q2", ["orders"]), // manejada
			createMockQuery("q3", ["products"]), // manejada
			createMockQuery("q4", ["inexistente"]), // no manejada
		];
		const result = calculateHandledQueriesPercentage(queries, nodes, edges);
		// 3 de 4 manejadas → 75%
		expect(result).toBeCloseTo(75, 4);
	});
});


describe("semántica de conexión (caracterización del algoritmo actual)", () => {
	it("nombres duplicados: basta una instancia conectada de cada nombre", () => {
		const nodes = buildNodes([
			createMockTableData("users_a", { label: "users" }),
			createMockTableData("users_b", { label: "users" }),
			createMockTableData("orders", { label: "orders" }),
		]);
		// Solo la primera instancia de "users" está conectada a "orders"
		const edges = [createMockEdge("users_a", "orders")];
		const queries = [createMockQuery("q1", ["users", "orders"])];

		expect(calculateHandledQueries(queries, nodes, edges)).toEqual([true]);
		expect(calculateHandledQueriesPercentage(queries, nodes, edges)).toBeCloseTo(
			100,
			4
		);
	});

	it("nombres duplicados sin ninguna instancia conectada: no manejada", () => {
		const nodes = buildNodes([
			createMockTableData("users_a", { label: "users" }),
			createMockTableData("users_b", { label: "users" }),
			createMockTableData("orders", { label: "orders" }),
		]);
		// "orders" queda aislada de ambas instancias de "users"
		const edges = [createMockEdge("products", "orders")];
		const queries = [createMockQuery("q1", ["users", "orders"])];

		expect(calculateHandledQueries(queries, nodes, edges)).toEqual([false]);
		expect(calculateHandledQueriesPercentage(queries, nodes, edges)).toBeCloseTo(
			0,
			4
		);
	});

	it("conectividad por pares, no global: A-B en X, B-C en Y, A-C en Z (3 nombres manejados)", () => {
		// Componentes: {a1,b1} = X, {b2,c1} = Y, {c2,a2} = Z.
		// Cada par de nombres comparte alguna componente, pero ninguna componente
		// contiene instancias de los tres nombres.
		const nodes = buildNodes([
			createMockTableData("a1", { label: "A" }),
			createMockTableData("a2", { label: "A" }),
			createMockTableData("b1", { label: "B" }),
			createMockTableData("b2", { label: "B" }),
			createMockTableData("c1", { label: "C" }),
			createMockTableData("c2", { label: "C" }),
		]);
		const edges = [
			createMockEdge("a1", "b1"),
			createMockEdge("b2", "c1"),
			createMockEdge("c2", "a2"),
		];
		const queries = [createMockQuery("q1", ["A", "B", "C"])];

		expect(calculateHandledQueries(queries, nodes, edges)).toEqual([true]);
	});

	it("conectividad por pares: si un par no está conectado, la query no se maneja", () => {
		// A-B comparten componente; C está en otra componente sin ninguna instancia
		// de A ni de B.
		const nodes = buildNodes([
			createMockTableData("a1", { label: "A" }),
			createMockTableData("a2", { label: "A" }),
			createMockTableData("b1", { label: "B" }),
			createMockTableData("b2", { label: "B" }),
			createMockTableData("c1", { label: "C" }),
		]);
		const edges = [
			createMockEdge("a1", "b1"),
			createMockEdge("a2", "b2"),
		];
		const queries = [createMockQuery("q1", ["A", "B", "C"])];

		expect(calculateHandledQueries(queries, nodes, edges)).toEqual([false]);
	});

	it("tablas anidadas en todos los niveles cuentan como conectadas", () => {
		const level3 = createMockTableData("line_flags", { label: "line_flags" });
		const level2 = createMockTableData("line_meta", {
			label: "line_meta",
			nestedTables: [level3],
		});
		const level1 = createMockTableData("order_items", {
			label: "order_items",
			nestedTables: [level2],
		});
		const nodes = [
			createMockTableNode("orders", {
				label: "orders",
				nestedTables: [level1],
			}),
		];

		const queries = [
			createMockQuery("q1", ["orders", "line_flags"]), // raíz ↔ nivel 3
			createMockQuery("q2", ["order_items", "line_meta"]), // nivel 1 ↔ nivel 2
			createMockQuery("q3", ["orders", "order_items", "line_meta", "line_flags"]),
		];

		expect(calculateHandledQueries(queries, nodes, [])).toEqual([
			true,
			true,
			true,
		]);
	});

	it("una tabla anidada se conecta con otra raíz a través del edge del padre", () => {
		const nodes = [
			createMockTableNode("orders", {
				label: "orders",
				nestedTables: [
					createMockTableData("order_items", {
						label: "order_items",
						nestedTables: [createMockTableData("order_tags", { label: "order_tags" })],
					}),
				],
			}),
			createMockTableNode("users", { label: "users" }),
		];
		const edges = [createMockEdge("orders", "users")];
		const queries = [
			createMockQuery("q1", ["order_tags", "users"]),
			createMockQuery("q2", ["order_tags", "inexistente"]),
		];

		expect(calculateHandledQueries(queries, nodes, edges)).toEqual([
			true,
			false,
		]);
	});

	it("edges que referencian nodos inexistentes se ignoran", () => {
		const nodes = buildNodes([
			createMockTableData("users", { label: "users" }),
			createMockTableData("orders", { label: "orders" }),
		]);
		const edges = [
			createMockEdge("ghost", "orders"),
			createMockEdge("users", "phantom"),
			createMockEdge("ghost", "phantom"),
		];
		const queries = [createMockQuery("q1", ["users", "orders"])];

		expect(calculateHandledQueries(queries, nodes, edges)).toEqual([false]);
		expect(calculateHandledQueriesPercentage(queries, nodes, edges)).toBeCloseTo(
			0,
			4
		);
	});

	it("colecciones vacías: la query se considera manejada y suma al porcentaje", () => {
		const nodes = buildNodes([createMockTableData("users", { label: "users" })]);
		const queries = [
			createMockQuery("q1", []),
			createMockQuery("q2", ["users"]),
		];

		expect(calculateHandledQueries(queries, nodes, [])).toEqual([true, true]);
		expect(calculateHandledQueriesPercentage(queries, nodes, [])).toBeCloseTo(
			100,
			4
		);
	});

	it("nombres repetidos dentro de una query se colapsan", () => {
		const nodes = buildNodes([createMockTableData("users", { label: "users" })]);
		const queries = [createMockQuery("q1", ["users", "users"])];

		expect(calculateHandledQueries(queries, nodes, [])).toEqual([true]);
	});

	it("dos nombres distintos con el mismo table id se consideran conectados", () => {
		const nodes = [
			createMockTableNode("orders", {
				label: "orders",
				nestedTables: [createMockTableData("orders", { label: "order_items" })],
			}),
		];
		const queries = [
			createMockQuery("q1", ["orders", "order_items"]),
		];

		expect(calculateHandledQueries(queries, nodes, [])).toEqual([true]);
	});

	it("colección inexistente entre varias existentes: no manejada, resto sin cambios", () => {
		const nodes = buildNodes([
			createMockTableData("users", { label: "users" }),
			createMockTableData("orders", { label: "orders" }),
			createMockTableData("products", { label: "products" }),
		]);
		const edges = [
			createMockEdge("users", "orders"),
			createMockEdge("orders", "products"),
		];
		const queries = [
			createMockQuery("q1", ["users", "orders", "products"]),
			createMockQuery("q2", ["users", "orders", "inexistente"]),
		];

		expect(calculateHandledQueries(queries, nodes, edges)).toEqual([
			true,
			false,
		]);
	});
});

describe("calculateHandledQueriesPercentage (sin estado entre llamadas)", () => {
	it("el porcentaje de un esquema no depende de lo calculado antes para otro", () => {
		const nodesA = buildNodes([
			createMockTableData("users"),
			createMockTableData("orders"),
		]);
		const edgesA = [createMockEdge("users", "orders")];
		const queriesA = [
			createMockQuery("q1", ["users", "orders"]),
			createMockQuery("q2", ["inexistente"]),
		];

		expect(calculateHandledQueriesPercentage(queriesA, nodesA, edgesA))
			.toBeCloseTo(50, 4);

		// Esquema intercalado, estructuralmente distinto
		const nodesB = buildNodes([createMockTableData("products")]);
		expect(
			calculateHandledQueriesPercentage(
				[createMockQuery("q1", ["products"])],
				nodesB,
				[]
			)
		).toBeCloseTo(100, 4);

		// Copia recién construida, estructuralmente igual a A
		const copiaNodes = buildNodes([
			createMockTableData("users"),
			createMockTableData("orders"),
		]);
		expect(
			calculateHandledQueriesPercentage(
				queriesA,
				copiaNodes,
				[createMockEdge("users", "orders")]
			)
		).toBeCloseTo(50, 4);

		// Mutación in-place de la lista de queries: se refleja el estado actual
		queriesA.push(createMockQuery("q3", ["users"]));
		const handled = calculateHandledQueries(queriesA, nodesA, edgesA).filter(
			Boolean
		).length;
		const percentage = calculateHandledQueriesPercentage(
			queriesA,
			nodesA,
			edgesA
		);

		expect(percentage).toBe(Math.round((handled / queriesA.length) * 10000) / 100);
		expect(percentage).toBeCloseTo(66.67, 2);
	});
});
