import { describe, expect, it, vi } from "vitest";
import { renderHook } from "@testing-library/react";
import type { Node } from "@xyflow/react";
import type { TableData } from "@fsd/entities/solution";
import { useTableConnect } from "./use-table-connect";

const SOURCE_ID = "source1";
const TARGET_ID = "target1";

function buildNodes(): Node<TableData>[] {
	return [
		{
			id: SOURCE_ID,
			type: "table",
			position: { x: 0, y: 0 },
			data: {
				id: SOURCE_ID,
				label: "orders",
				columns: [
					{ id: `${SOURCE_ID}-aaaaaaa1`, name: "orders_id", type: "PRIMARY_KEY" },
				],
				nestedTables: [],
				submodelIndex: 0,
			},
		},
		{
			id: TARGET_ID,
			type: "table",
			position: { x: 200, y: 0 },
			data: {
				id: TARGET_ID,
				label: "customers",
				columns: [
					{
						id: `${TARGET_ID}-bbbbbbb1`,
						name: "customers_id",
						type: "PRIMARY_KEY",
					},
				],
				nestedTables: [],
				submodelIndex: 1,
			},
		},
	];
}

describe("useTableConnect — connect behaviour through getNodes", () => {
	it("adds the FK column to the source node and creates the edge", () => {
		const nodes = buildNodes();
		const editNode = vi.fn();
		const addEdge = vi.fn();
		const setEdges = vi.fn();

		const { result } = renderHook(() =>
			useTableConnect({
				getNodes: () => nodes,
				edges: [],
				editNode,
				addEdge,
				setEdges,
			}),
		);

		result.current.handleConnect({
			source: SOURCE_ID,
			target: TARGET_ID,
			sourceHandle: null,
			targetHandle: null,
		});

		expect(editNode).toHaveBeenCalledTimes(1);
		const [calledNodeId, updatedNode] = editNode.mock.calls[0] as [
			string,
			Node<TableData>,
		];
		expect(calledNodeId).toBe(SOURCE_ID);
		expect(updatedNode.data.columns.map((column) => column.name)).toEqual([
			"orders_id",
			"customers_id",
		]);
		expect(updatedNode.data.columns[1]?.type).toBe("FOREIGN_KEY");
		expect(updatedNode.data.submodelIndex).toBe(1);
		expect(addEdge).toHaveBeenCalledWith({
			id: `e-${SOURCE_ID}-${TARGET_ID}`,
			source: SOURCE_ID,
			target: TARGET_ID,
		});
	});
});
