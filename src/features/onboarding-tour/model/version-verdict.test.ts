import { describe, expect, it } from "vitest";
import type { VersionFrontend } from "@fsd/entities/solution";
import {
	createMockEdge,
	createMockQuery,
	createMockTableData,
	createMockTableNode,
} from "@fsd/entities/solution/lib/metrics/metrics.fixtures";
import {
	rankVersions,
	scoreVersions,
	type VersionScore,
} from "./version-verdict";

const score = (
	id: string,
	completude: number,
	total: number,
): VersionScore => ({
	id,
	name: id,
	accessPattern: 0,
	recoveryCost: 0,
	redundancy: 0,
	completude,
	total,
});

const ids = (scores: VersionScore[]) => scores.map((item) => item.id);

describe("rankVersions", () => {
	it("puts the version that answers more queries first", () => {
		expect(ids(rankVersions([score("v1", 50, 1), score("v2", 100, 9)]))).toEqual([
			"v2",
			"v1",
		]);
	});

	it("breaks ties with the lowest combined cost", () => {
		expect(ids(rankVersions([score("v1", 100, 6.2), score("v2", 100, 4.1)]))).toEqual([
			"v2",
			"v1",
		]);
	});

	it("keeps the original order on a full tie", () => {
		expect(ids(rankVersions([score("v1", 100, 4), score("v2", 100, 4)]))).toEqual([
			"v1",
			"v2",
		]);
	});

	it("does not mutate its input", () => {
		const input = [score("v1", 0, 1), score("v2", 100, 1)];
		rankVersions(input);
		expect(ids(input)).toEqual(["v1", "v2"]);
	});
});

describe("scoreVersions", () => {
	const referenced = {
		_id: "version_referenced",
		description: "Referenciado",
		solution_id: "solution_1",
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

	const embedded = {
		_id: "version_embedded",
		description: "Embebido",
		solution_id: "solution_1",
		nodes: [
			createMockTableNode("orders", {
				columns: [{ id: "c1", name: "id", type: "PRIMARY_KEY" }],
				nestedTables: [
					createMockTableData("order_items", {
						label: "order_items",
						columns: [{ id: "n1", name: "product_id", type: "VARCHAR" }],
					}),
				],
			}),
		],
		edges: [],
	};

	const duplicated = {
		_id: "version_duplicated",
		description: "Duplicado",
		solution_id: "solution_1",
		nodes: [
			createMockTableNode("users_a", {
				label: "users",
				columns: [{ id: "c1", name: "id", type: "PRIMARY_KEY" }],
			}),
			createMockTableNode("users_b", {
				label: "users",
				columns: [{ id: "c2", name: "id", type: "PRIMARY_KEY" }],
			}),
		],
		edges: [],
	};

	const versions: VersionFrontend[] = [referenced, embedded, duplicated];

	const queries = [
		createMockQuery("q1", ["users", "orders"]),
		createMockQuery("q2", ["orders"]),
	];

	it("keeps the metric values and the total of every version", () => {
		expect(scoreVersions(versions, queries)).toEqual([
			{
				id: "version_referenced",
				name: "Referenciado",
				// Sin nested: 0*0.4 + 1*0.6; 2 columnas simples + AP; sin nombres repetidos.
				accessPattern: 0.6,
				recoveryCost: 1.62,
				redundancy: 0,
				completude: 100,
				total: 2.22,
			},
			{
				id: "version_embedded",
				name: "Embebido",
				// 1 nivel de anidamiento: 1*0.4 + 0*0.6; 2 columnas + 1 nested + AP.
				accessPattern: 0.4,
				recoveryCost: 1.91,
				redundancy: 0,
				completude: 50,
				total: 2.31,
			},
			{
				id: "version_duplicated",
				name: "Duplicado",
				accessPattern: 0,
				recoveryCost: 1.02,
				redundancy: 1,
				completude: 0,
				total: 2.02,
			},
		]);
	});

	it("keeps one score per version in the input order", () => {
		expect(scoreVersions(versions, queries).map((item) => item.id)).toEqual([
			"version_referenced",
			"version_embedded",
			"version_duplicated",
		]);
	});

	it("returns no scores for no versions", () => {
		expect(scoreVersions([], queries)).toEqual([]);
	});
});
