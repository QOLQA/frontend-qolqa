import { describe, it, expect } from "vitest";
import type { Node, Edge } from "@xyflow/react";
import {
	calculateAccessPatternPure,
	getAccessPattern,
} from "./accessPattern";
import {
	createMockTableNode,
	createMockEdge,
	createMockTableData,
} from "./metrics.fixtures";

describe("calculateAccessPatternPure (AP)", () => {
	it("grafo vacío devuelve 0", () => {
		const result = calculateAccessPatternPure([], []);
		expect(result).toBeCloseTo(0, 4);
	});

	it("1 colección sin relaciones: maxDepth=0, maxRelations=0 → AP=0", () => {
		const nodes = [createMockTableNode("users")];
		const result = calculateAccessPatternPure(nodes, []);
		expect(result).toBeCloseTo(0, 4);
	});

	it("2 colecciones referenciadas (1 edge): maxDepth=0, maxRelations=1 → AP=0.6", () => {
		const nodes = [
			createMockTableNode("users"),
			createMockTableNode("orders"),
		];
		const edges = [createMockEdge("users", "orders")];
		const result = calculateAccessPatternPure(nodes, edges);
		expect(result).toBeCloseTo(0.6, 4);
	});

	it("esquema embedido (1 nodo con 1 nested): maxDepth=1, maxRelations=0 → AP=0.4", () => {
		const nested = createMockTableData("order_items");
		const nodes = [
			createMockTableNode("orders", {
				nestedTables: [nested],
			}),
		];
		const result = calculateAccessPatternPure(nodes, []);
		expect(result).toBeCloseTo(0.4, 4);
	});

	it("embbedo vs referenciado: AP del embbedo es menor que la del referenciado", () => {
		// Referenciado: 2 nodos conectados por edge
		const refNodes = [
			createMockTableNode("users"),
			createMockTableNode("orders"),
		];
		const refEdges = [createMockEdge("users", "orders")];
		const apReferenciado = calculateAccessPatternPure(refNodes, refEdges);

		// Embedo: 1 nodo con nested table
		const nested = createMockTableData("order_items");
		const embNodes = [
			createMockTableNode("orders", {
				nestedTables: [nested],
			}),
		];
		const apEmbedido = calculateAccessPatternPure(embNodes, []);

		// Embbedo visita menos colecciones → AP menor
		expect(apEmbedido).toBeLessThan(apReferenciado);
		expect(apReferenciado).toBeCloseTo(0.6, 4);
		expect(apEmbedido).toBeCloseTo(0.4, 4);
	});

	it("nodos aislados sin queries asociadas: maxRelations=0, AP solo por profundidad", () => {
		const nodes = [
			createMockTableNode("users"),
			createMockTableNode("orders"),
			createMockTableNode("products"),
		];
		// Sin edges: maxRelations=0, maxDepth=0 → AP=0
		const result = calculateAccessPatternPure(nodes, []);
		expect(result).toBeCloseTo(0, 4);
	});

	it("división por cero no aplica en AP: nunca divide, devuelve número finito", () => {
		const result = calculateAccessPatternPure([], []);
		expect(Number.isFinite(result)).toBe(true);
	});
});

describe("getAccessPattern (cálculo directo, sin caché)", () => {
	it("devuelve el mismo resultado para el mismo grafo", () => {
		const nodes = [createMockTableNode("users"), createMockTableNode("orders")];
		const edges = [createMockEdge("users", "orders")];

		const primera = getAccessPattern(nodes, edges);
		const segunda = getAccessPattern(nodes, edges);

		expect(segunda).toBe(primera);
		expect(primera).toBeCloseTo(0.6, 4);
	});

	it("refleja los cambios de estructura entre llamadas", () => {
		const nodosIniciales = [createMockTableNode("users")];
		const edges: Edge[] = [];

		const inicial = getAccessPattern(nodosIniciales, edges);
		expect(inicial).toBeCloseTo(0, 4);

		// Mismo id pero distinto label/estructura → se refleja el cambio
		const nodosModificados = [
			createMockTableNode("users", {
				label: "users_renamed",
			}),
		];
		const modificado = getAccessPattern(nodosModificados, edges);
		expect(modificado).toBeCloseTo(0, 4);

		// Agregar un nodo cambia la estructura
		const nodosConMas = [
			createMockTableNode("users"),
			createMockTableNode("orders"),
		];
		const conMas = getAccessPattern(nodosConMas, edges);
		expect(conMas).toBeCloseTo(0, 4);

		// Agregar una edge cambia el resultado
		const conEdge = getAccessPattern(
			nodosConMas,
			[createMockEdge("users", "orders")]
		);
		expect(conEdge).toBeCloseTo(0.6, 4);
		expect(conEdge).not.toBe(0);
	});

	it("no devuelve datos obsoletos tras mutar un nodo existente", () => {
		const base = [createMockTableNode("users")];
		const edges: Edge[] = [];

		const antes = getAccessPattern(base, edges);
		expect(antes).toBeCloseTo(0, 4);

		// Mutar el nodo en su sitio (misma identidad de nodo y de data)
		const mutado = [createMockTableNode("users", { label: "usuarios" })];
		const despues = getAccessPattern(mutado, edges);
		expect(despues).toBeCloseTo(0, 4);
		expect(despues).toBe(antes);
	});

	it("el resultado de un esquema no depende de lo calculado antes para otro", () => {
		const users = createMockTableNode("users");
		const orders = createMockTableNode("orders");
		const esquemaA = [users, orders];
		const edgesA = [createMockEdge("users", "orders")];

		expect(getAccessPattern(esquemaA, edgesA)).toBeCloseTo(0.6, 4);

		// Esquema intercalado, estructuralmente distinto
		const esquemaB = [
			createMockTableNode("orders", {
				nestedTables: [createMockTableData("order_items")],
			}),
		];
		expect(getAccessPattern(esquemaB, [])).toBeCloseTo(0.4, 4);

		// Copia recién construida, estructuralmente igual a A
		const copiaA = [
			createMockTableNode("users"),
			createMockTableNode("orders"),
		];
		expect(getAccessPattern(copiaA, [createMockEdge("users", "orders")])).toBe(
			calculateAccessPatternPure(copiaA, edgesA),
		);

		// Mutación in-place de un nodo ya usado: se refleja el estado actual
		users.data.nestedTables = [
			...(users.data.nestedTables ?? []),
			createMockTableData("order_items"),
		];
		expect(getAccessPattern(esquemaA, edgesA)).toBe(
			calculateAccessPatternPure(esquemaA, edgesA),
		);
		expect(getAccessPattern(esquemaA, edgesA)).toBeCloseTo(1, 4);
	});
});
