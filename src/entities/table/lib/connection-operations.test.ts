import { describe, expect, it } from "vitest";
import type { Edge, Node } from "@xyflow/react";
import type { TableData } from "@fsd/entities/solution";
import { collectSubmodelIndexUpdates } from "./connection-operations";

function buildNode(
	id: string,
	submodelIndex?: number,
	data: Partial<TableData> = {}
): Node<TableData> {
	return {
		id,
		type: "table",
		position: { x: 0, y: 0 },
		data: {
			id,
			label: id,
			columns: [],
			nestedTables: [],
			...(submodelIndex === undefined ? {} : { submodelIndex }),
			...data,
		},
	};
}

function buildEdge(source: string, target: string): Edge {
	return { id: `e-${source}-${target}`, source, target };
}

function indexOf(nodes: Node<TableData>[], id: string): number | undefined {
	return nodes.find((node) => node.id === id)?.data.submodelIndex;
}

/**
 * Submodel index planning for connect / disconnect / node removal.
 *
 * `submodelIndex` drives the table colors and the comparison grouping, so the
 * partition it describes is the observable behaviour: tables that are connected
 * share an index, and two different components never share one.
 */
describe("collectSubmodelIndexUpdates — connect (component merge)", () => {
	const nodes = [
		buildNode("a", 0),
		buildNode("b", 0),
		buildNode("c", 1),
		buildNode("d", 1),
	];
	// The new edge joins the `a`,`b` component with `c`.
	const mergedEdges = [buildEdge("a", "b"), buildEdge("a", "c")];

	it("gives every node of the merged component the target index", () => {
		const updates = collectSubmodelIndexUpdates(nodes, mergedEdges, [
			{ nodeId: "c", submodelIndex: 1 },
		]);

		expect([...updates.keys()].sort()).toEqual(["a", "b"]);
		expect(updates.get("a")?.data.submodelIndex).toBe(1);
		expect(updates.get("b")?.data.submodelIndex).toBe(1);
	});

	it("leaves every node whose index already matches out of the update map", () => {
		const updates = collectSubmodelIndexUpdates(nodes, mergedEdges, [
			{ nodeId: "c", submodelIndex: 1 },
		]);

		expect(updates.has("c")).toBe(false);
		expect(updates.has("d")).toBe(false);
	});

	it("writes the same index into the nested tables of a merged node", () => {
		const nestedNodes = [
			buildNode("a", 0, {
				nestedTables: [
					{
						id: "a-nested",
						label: "a-nested",
						columns: [],
						submodelIndex: 0,
						nestedTables: [
							{
								id: "a-nested-nested",
								label: "a-nested-nested",
								columns: [],
								submodelIndex: 0,
							},
						],
					},
				],
			}),
			buildNode("c", 3),
		];

		const updates = collectSubmodelIndexUpdates(
			nestedNodes,
			[buildEdge("a", "c")],
			[{ nodeId: "c", submodelIndex: 3 }]
		);

		const nested = updates.get("a")?.data.nestedTables?.[0];
		expect(updates.get("a")?.data.submodelIndex).toBe(3);
		expect(nested?.submodelIndex).toBe(3);
		expect(nested?.nestedTables?.[0]?.submodelIndex).toBe(3);
	});

	it("updates a node whose root index matches but whose nested table does not", () => {
		const nestedNodes = [
			buildNode("a", 3, {
				nestedTables: [
					{
						id: "a-nested",
						label: "a-nested",
						columns: [],
						submodelIndex: 1,
					},
				],
			}),
			buildNode("c", 3),
		];

		const updates = collectSubmodelIndexUpdates(
			nestedNodes,
			[buildEdge("a", "c")],
			[{ nodeId: "c", submodelIndex: 3 }]
		);

		expect(updates.get("a")?.data.submodelIndex).toBe(3);
		expect(updates.get("a")?.data.nestedTables?.[0]?.submodelIndex).toBe(3);
	});
});

describe("collectSubmodelIndexUpdates — disconnect (detached component)", () => {
	it("gives the detached component a fresh index no other component uses", () => {
		const nodes = [
			buildNode("a", 0),
			buildNode("b", 0),
			buildNode("c", 5),
			buildNode("d", 7),
		];
		// The removed edge was between `b` and `c`: `c` is now on its own.
		const edgesAfterRemoval = [buildEdge("a", "b")];

		const updates = collectSubmodelIndexUpdates(nodes, edgesAfterRemoval, [
			{ nodeId: "c", freshIndex: true },
		]);

		expect([...updates.keys()]).toEqual(["c"]);
		// 0 and 7 are in use by the other components; 5 was `c`'s own (now freed).
		expect(updates.get("c")?.data.submodelIndex).toBe(8);
	});

	it("does not let the reassigned component's own index inflate the next free index", () => {
		const nodes = [buildNode("a", 0), buildNode("b", 7)];
		// `b` is the reassigned one, so its old 7 is free for reuse.
		const edgesAfterRemoval: Edge[] = [];

		const updates = collectSubmodelIndexUpdates(nodes, edgesAfterRemoval, [
			{ nodeId: "b", freshIndex: true },
		]);

		expect(updates.get("b")?.data.submodelIndex).toBe(1);
		expect(indexOf(nodes, "a")).toBe(0);
	});
});

describe("collectSubmodelIndexUpdates — node removal", () => {
	it("never gives a detached component an index in use by another component", () => {
		// The removed node used to join `a`/`b` with nothing else; `c`/`d` keep 2.
		const remaining = [
			buildNode("a", 0),
			buildNode("b", 0),
			buildNode("c", 2),
			buildNode("d", 2),
		];
		const finalEdges = [buildEdge("a", "b"), buildEdge("c", "d")];

		const updates = collectSubmodelIndexUpdates(remaining, finalEdges, [
			{ nodeId: "a", freshIndex: true },
		]);

		expect([...updates.keys()].sort()).toEqual(["a", "b"]);
		const assigned = updates.get("a")?.data.submodelIndex;
		expect(assigned).toBe(3);
		const usedByOtherComponents = remaining
			.filter((node) => !updates.has(node.id))
			.map((node) => node.data.submodelIndex);
		expect(usedByOtherComponents).not.toContain(assigned);
	});

	it("gives each part of a split component its own non-colliding index", () => {
		// Removing the node between `a` and `c` leaves two isolated components.
		const remaining = [buildNode("a", 0), buildNode("c", 0), buildNode("b", 4)];

		const updates = collectSubmodelIndexUpdates(remaining, [], [
			{ nodeId: "a", freshIndex: true },
			{ nodeId: "c", freshIndex: true },
		]);

		const first = updates.get("a")?.data.submodelIndex;
		const second = updates.get("c")?.data.submodelIndex;
		expect(first).toBe(5);
		expect(second).toBe(6);
		expect(first).not.toBe(second);
		expect([first, second]).not.toContain(4);
	});
});

describe("collectSubmodelIndexUpdates — defensive cases", () => {
	it("returns an empty map when nothing must change", () => {
		const nodes = [buildNode("a", 0), buildNode("b", 0)];

		expect(
			collectSubmodelIndexUpdates(nodes, [buildEdge("a", "b")], [])
		).toEqual(new Map());
	});

	it("ignores assignments for unknown node ids", () => {
		const nodes = [buildNode("a", 0)];

		expect(
			collectSubmodelIndexUpdates(nodes, [], [
				{ nodeId: "missing", submodelIndex: 4 },
			])
		).toEqual(new Map());
	});

	it("ignores edges that reference nodes outside the given node list", () => {
		const nodes = [buildNode("a", 0), buildNode("b", 0)];

		const updates = collectSubmodelIndexUpdates(
			nodes,
			[buildEdge("a", "b"), buildEdge("removed", "a")],
			[{ nodeId: "a", freshIndex: true }]
		);

		// `a` and `b` are still one component, so both take the fresh index.
		expect([...updates.keys()].sort()).toEqual(["a", "b"]);
		expect(updates.get("b")?.data.submodelIndex).toBe(
			updates.get("a")?.data.submodelIndex
		);
	});
});
