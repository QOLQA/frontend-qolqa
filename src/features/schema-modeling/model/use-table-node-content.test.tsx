import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import type { Node, NodeChange } from "@xyflow/react";
import type { TableData } from "@fsd/entities/solution";
import { useSolutionStore } from "@fsd/entities/solution";
import { useTableNodeContent } from "./use-table-node-content";

const NODE_A_ID = "node-a";
const NODE_B_ID = "node-b";

function buildNode(id: string, label: string): Node<TableData> {
	return {
		id,
		type: "table",
		position: { x: 0, y: 0 },
		data: {
			id,
			label,
			columns: [{ id: `${id}-aaaaaaaa`, name: `${label}_id`, type: "PRIMARY_KEY" }],
			nestedTables: [],
		},
	};
}

function seedStore(): Node<TableData>[] {
	const nodes = [buildNode(NODE_A_ID, "orders"), buildNode(NODE_B_ID, "customers")];
	useSolutionStore.setState({ nodes, edges: [] });
	return nodes;
}

function applyNodeChanges(changes: NodeChange<Node<TableData>>[]) {
	act(() => {
		useSolutionStore.getState().onNodesChange(changes);
	});
}

/** Mounts the hook for node A and counts every render of its render callback. */
function mountNodeA(dataA: TableData) {
	let renders = 0;
	const view = renderHook(() => {
		renders += 1;
		return useTableNodeContent({ id: NODE_A_ID, data: dataA });
	});
	return { ...view, renderCount: () => renders };
}

/**
 * Render contract of the per-table hook (S5/S2).
 *
 * Dragging one table replaces the store `nodes` array on every frame, so a hook
 * that subscribes to `nodes` re-renders every TableNode on every drag frame.
 * The handlers only need the nodes when they are called, never during render.
 */
describe("useTableNodeContent — render isolation", () => {
	beforeEach(() => {
		seedStore();
	});

	it("does not re-render when another node is dragged", () => {
		const nodes = seedStore();
		const { renderCount } = mountNodeA(nodes[0].data);
		const rendersAfterMount = renderCount();

		applyNodeChanges([
			{
				id: NODE_B_ID,
				type: "position",
				position: { x: 120, y: 80 },
				dragging: true,
			},
		]);

		expect(useSolutionStore.getState().nodes[1]?.position).toEqual({
			x: 120,
			y: 80,
		});
		expect(renderCount()).toBe(rendersAfterMount);
	});

	it("does not re-render when another node is selected", () => {
		const nodes = seedStore();
		const { renderCount } = mountNodeA(nodes[0].data);
		const rendersAfterMount = renderCount();

		applyNodeChanges([{ id: NODE_B_ID, type: "select", selected: true }]);

		expect(useSolutionStore.getState().nodes[1]?.selected).toBe(true);
		expect(renderCount()).toBe(rendersAfterMount);
	});

	it("does not re-render when another node changes dimensions", () => {
		const nodes = seedStore();
		const { renderCount } = mountNodeA(nodes[0].data);
		const rendersAfterMount = renderCount();

		applyNodeChanges([
			{ id: NODE_B_ID, type: "dimensions", dimensions: { width: 320, height: 180 } },
		]);

		expect(useSolutionStore.getState().nodes[1]?.measured?.width).toBe(320);
		expect(renderCount()).toBe(rendersAfterMount);
	});
});

describe("useTableNodeContent — call-time node reads", () => {
	beforeEach(() => {
		seedStore();
	});

	it("deletes a column added to the store after mount", () => {
		const nodes = seedStore();
		const { result } = mountNodeA(nodes[0].data);
		// Captured before the structural edit: the handler must read the store when
		// it runs, not from the closure it was created with.
		const handleDeleteAttribute = result.current.handleDeleteAttribute;
		const addedColumnId = `${NODE_A_ID}-bbbbbbbb`;

		act(() => {
			const currentNode = useSolutionStore.getState().nodes[0];
			useSolutionStore.getState().editNode(NODE_A_ID, {
				...currentNode,
				data: {
					...currentNode.data,
					columns: [
						...currentNode.data.columns,
						{ id: addedColumnId, name: "status", type: "TEXT" },
					],
				},
			});
		});

		act(() => {
			handleDeleteAttribute(addedColumnId);
		});

		const columnIds = useSolutionStore
			.getState()
			.nodes[0]?.data.columns.map((column) => column.id);
		expect(columnIds).toEqual([`${NODE_A_ID}-aaaaaaaa`]);
	});
});
