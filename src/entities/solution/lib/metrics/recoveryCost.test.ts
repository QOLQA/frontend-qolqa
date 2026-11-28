import { describe, it, expect } from "vitest";
import type { Edge } from "@xyflow/react";
import {
	calculateRecoveryCostFromAccessPattern,
	calculateRecoveryCostPure,
	getRecoveryCost,
} from "./recoveryCost";
import { calculateAccessPatternPure } from "./accessPattern";
import { createMockTableNode, createMockEdge, createMockTableData } from "./metrics.fixtures";

describe("calculateRecoveryCostPure (RC)", () => {
	it("grafo vacío devuelve 0", () => {
		const result = calculateRecoveryCostPure([], []);
		expect(result).toBeCloseTo(0, 4);
	});

	it("1 colección con 2 columnas simples, sin relaciones: RC = 2*0.51 + 0 + AP(0) = 1.02", () => {
		const nodes = [
			createMockTableNode("users", {
				columns: [
					{ id: "c1", name: "id", type: "PRIMARY_KEY" },
					{ id: "c2", name: "name", type: "VARCHAR" },
				],
			}),
		];
		const result = calculateRecoveryCostPure(nodes, []);
		expect(result).toBeCloseTo(1.02, 4);
	});

	it("2 colecciones referenciadas con 1 columna cada una: RC = 2*0.51 + 0 + AP(0.6) = 1.62", () => {
		const nodes = [
			createMockTableNode("users", {
				columns: [{ id: "c1", name: "id", type: "PRIMARY_KEY" }],
			}),
			createMockTableNode("orders", {
				columns: [{ id: "c1", name: "id", type: "PRIMARY_KEY" }],
			}),
		];
		const edges = [createMockEdge("users", "orders")];
		const result = calculateRecoveryCostPure(nodes, edges);
		expect(result).toBeCloseTo(1.62, 4);
	});

	it("esquema embedido (1 nodo con 1 nested, 1 columna cada uno): RC = 2*0.51 + 1*0.49 + AP(0.4) = 1.91", () => {
		const nested = createMockTableData("order_items", {
			columns: [{ id: "c1", name: "product_id", type: "VARCHAR" }],
		});
		const nodes = [
			createMockTableNode("orders", {
				columns: [{ id: "c1", name: "order_id", type: "PRIMARY_KEY" }],
				nestedTables: [nested],
			}),
		];
		const result = calculateRecoveryCostPure(nodes, []);
		expect(result).toBeCloseTo(1.91, 4);
	});

	it("embbedo vs referenciado: RC del embedido es mayor (más nested tables)", () => {
		// Referenciado: 2 nodos, 1 columna cada uno, 1 edge
		const refNodes = [
			createMockTableNode("users", {
				columns: [{ id: "c1", name: "id", type: "PRIMARY_KEY" }],
			}),
			createMockTableNode("orders", {
				columns: [{ id: "c1", name: "id", type: "PRIMARY_KEY" }],
			}),
		];
		const refEdges = [createMockEdge("users", "orders")];
		const rcReferenciado = calculateRecoveryCostPure(refNodes, refEdges);

		// Embedo: 1 nodo con 1 nested, 1 columna cada uno
		const nested = createMockTableData("order_items", {
			columns: [{ id: "c1", name: "product_id", type: "VARCHAR" }],
		});
		const embNodes = [
			createMockTableNode("orders", {
				columns: [{ id: "c1", name: "order_id", type: "PRIMARY_KEY" }],
				nestedTables: [nested],
			}),
		];
		const rcEmbedido = calculateRecoveryCostPure(embNodes, []);

		expect(rcReferenciado).toBeCloseTo(1.62, 4);
		expect(rcEmbedido).toBeCloseTo(1.91, 4);
		expect(rcEmbedido).toBeGreaterThan(rcReferenciado);
	});

	it("colecciones sin atributos (columns vacías): no rompe, RC solo por AP", () => {
		const nodes = [
			createMockTableNode("users", { columns: [] }),
			createMockTableNode("orders", { columns: [] }),
		];
		const edges = [createMockEdge("users", "orders")];
		const result = calculateRecoveryCostPure(nodes, edges);
		// totalAttrs=0, totalNested=0, AP=0.6 → RC=0.6
		expect(result).toBeCloseTo(0.6, 4);
	});

	it("división por cero no aplica en RC: nunca divide", () => {
		const result = calculateRecoveryCostPure([], []);
		expect(Number.isFinite(result)).toBe(true);
	});
});

describe("calculateRecoveryCostFromAccessPattern (AP ya calculado)", () => {
	it("usa el access pattern recibido en lugar de recalcularlo: 2*0.51 + 0 + 0.6 = 1.62", () => {
		const nodes = [
			createMockTableNode("users", {
				columns: [
					{ id: "c1", name: "id", type: "PRIMARY_KEY" },
					{ id: "c2", name: "name", type: "VARCHAR" },
				],
			}),
		];

		expect(calculateRecoveryCostFromAccessPattern(nodes, 0.6)).toBeCloseTo(
			1.62,
			4
		);
	});

	it("coincide con calculateRecoveryCostPure cuando recibe su access pattern", () => {
		const nodes = [
			createMockTableNode("orders", {
				columns: [{ id: "c1", name: "order_id", type: "PRIMARY_KEY" }],
				nestedTables: [
					createMockTableData("order_items", {
						columns: [
							{ id: "c1", name: "product_id", type: "VARCHAR" },
						],
					}),
				],
			}),
		];
		const edges = [createMockEdge("orders", "orders")];
		const accessPattern = calculateAccessPatternPure(nodes, edges);

		expect(calculateRecoveryCostFromAccessPattern(nodes, accessPattern)).toBe(
			calculateRecoveryCostPure(nodes, edges)
		);
		expect(
			calculateRecoveryCostFromAccessPattern(nodes, accessPattern)
		).toBeCloseTo(2 * 0.51 + 1 * 0.49 + accessPattern, 4);
	});

	it("grafo vacío con access pattern 0 devuelve 0", () => {
		expect(calculateRecoveryCostFromAccessPattern([], 0)).toBe(0);
	});
});

describe("getRecoveryCost (cálculo directo, sin caché)", () => {
	it("devuelve el mismo resultado para el mismo grafo", () => {
		const nodes = [
			createMockTableNode("users", {
				columns: [
					{ id: "c1", name: "id", type: "PRIMARY_KEY" },
					{ id: "c2", name: "name", type: "VARCHAR" },
				],
			}),
		];
		const edges: Edge[] = [];

		const primera = getRecoveryCost(nodes, edges);
		const segunda = getRecoveryCost(nodes, edges);

		expect(segunda).toBe(primera);
		expect(primera).toBeCloseTo(1.02, 4);
	});

	it("refleja los cambios de estructura del grafo entre llamadas", () => {
		const nodosIniciales = [
			createMockTableNode("users", {
				columns: [
					{ id: "c1", name: "id", type: "PRIMARY_KEY" },
					{ id: "c2", name: "name", type: "VARCHAR" },
				],
			}),
		];
		const edges: Edge[] = [];

		const inicial = getRecoveryCost(nodosIniciales, edges);
		expect(inicial).toBeCloseTo(1.02, 4);

		// Agregar un nodo y una edge cambia el resultado
		const conMas = getRecoveryCost(
			[
				createMockTableNode("users", {
					columns: [{ id: "c1", name: "id", type: "PRIMARY_KEY" }],
				}),
				createMockTableNode("orders", {
					columns: [{ id: "c1", name: "id", type: "PRIMARY_KEY" }],
				}),
			],
			[createMockEdge("users", "orders")]
		);
		expect(conMas).toBeCloseTo(1.62, 4);
		expect(conMas).not.toBe(inicial);
	});

	it("el resultado de un esquema no depende de lo calculado antes para otro", () => {
		const users = createMockTableNode("users", {
			columns: [{ id: "c1", name: "id", type: "PRIMARY_KEY" }],
		});
		const orders = createMockTableNode("orders", {
			columns: [{ id: "c1", name: "id", type: "PRIMARY_KEY" }],
		});
		const esquemaA = [users, orders];
		const edgesA = [createMockEdge("users", "orders")];

		expect(getRecoveryCost(esquemaA, edgesA)).toBeCloseTo(1.62, 4);

		// Esquema intercalado, estructuralmente distinto
		const esquemaB = [createMockTableNode("products", { columns: [] })];
		expect(getRecoveryCost(esquemaB, [])).toBeCloseTo(0, 4);

		// Copia recién construida, estructuralmente igual a A
		const copiaA = [
			createMockTableNode("users", {
				columns: [{ id: "c1", name: "id", type: "PRIMARY_KEY" }],
			}),
			createMockTableNode("orders", {
				columns: [{ id: "c1", name: "id", type: "PRIMARY_KEY" }],
			}),
		];
		expect(getRecoveryCost(copiaA, [createMockEdge("users", "orders")])).toBe(
			calculateRecoveryCostPure(copiaA, [createMockEdge("users", "orders")])
		);

		// Mutación in-place del mismo nodo: se refleja el estado actual
		users.data.columns = [
			...users.data.columns,
			{ id: "c2", name: "name", type: "VARCHAR" },
		];
		expect(getRecoveryCost(esquemaA, edgesA)).toBe(
			calculateRecoveryCostPure(esquemaA, edgesA)
		);
		expect(getRecoveryCost(esquemaA, edgesA)).toBeCloseTo(3 * 0.51 + 0.6, 4);
	});
});
