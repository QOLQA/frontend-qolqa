import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, renderHook } from "@testing-library/react";
import type { Edge, Node } from "@xyflow/react";
import type { TableData } from "@fsd/entities/solution";
import { useSolutionStore } from "@fsd/entities/solution";
import { canvasPersistStorage } from "@fsd/entities/solution/model/state/solutionStore";
import { useTableConnect } from "./use-table-connect";
import { getStoreNodes } from "./store-nodes";

const SOURCE_ID = "source1";
const TARGET_ID = "target1";

function buildTable(
	id: string,
	label: string,
	submodelIndex?: number
): Node<TableData> {
	return {
		id,
		type: "table",
		position: { x: 0, y: 0 },
		data: {
			id,
			label,
			columns: [
				{ id: `${id}-aaaaaaa1`, name: `${label}_id`, type: "PRIMARY_KEY" },
			],
			nestedTables: [],
			...(submodelIndex === undefined ? {} : { submodelIndex }),
		},
	};
}

function buildEdge(source: string, target: string): Edge {
	return { id: `e-${source}-${target}`, source, target };
}

function buildNodes(): Node<TableData>[] {
	return [
		buildTable(SOURCE_ID, "orders", 0),
		buildTable(TARGET_ID, "customers", 1),
	];
}

/**
 * Wires the hook to the real store the way the canvas does: the handlers read
 * the live nodes through `getStoreNodes` and write each batch once.
 */
function storeWiring(edges: Edge[]) {
	const state = useSolutionStore.getState();
	return {
		getNodes: getStoreNodes,
		edges,
		editNodes: state.editNodes,
		addEdge: state.addEdge,
		setEdges: state.setEdges,
	};
}

function seedStore(nodes: Node<TableData>[], edges: Edge[]): void {
	useSolutionStore.setState({ id: "", nodes, edges });
}

describe("useTableConnect — connect behaviour through getNodes", () => {
	it("adds the FK column to the source node and creates the edge", () => {
		const nodes = buildNodes();
		const editNodes = vi.fn();
		const addEdge = vi.fn();
		const setEdges = vi.fn();

		const { result } = renderHook(() =>
			useTableConnect({
				getNodes: () => nodes,
				edges: [],
				editNodes,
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

		expect(editNodes).toHaveBeenCalledTimes(1);
		const updates = editNodes.mock.calls[0]?.[0] as ReadonlyMap<
			string,
			Node<TableData>
		>;
		const updatedSource = updates.get(SOURCE_ID);
		expect(updatedSource?.data.columns.map((column) => column.name)).toEqual([
			"orders_id",
			"customers_id",
		]);
		expect(updatedSource?.data.columns[1]?.type).toBe("FOREIGN_KEY");
		expect(updatedSource?.data.submodelIndex).toBe(1);
		expect(addEdge).toHaveBeenCalledWith({
			id: `e-${SOURCE_ID}-${TARGET_ID}`,
			source: SOURCE_ID,
			target: TARGET_ID,
		});
	});

	it("keeps the duplicate-connection guard", () => {
		const nodes = buildNodes();
		const source = nodes[0] as Node<TableData>;
		source.data.columns.push({
			id: `e-${SOURCE_ID}-${TARGET_ID}`,
			name: "customers_id",
			type: "FOREIGN_KEY",
		});
		const editNodes = vi.fn();
		const addEdge = vi.fn();
		const onError = vi.fn();

		const { result } = renderHook(() =>
			useTableConnect({
				getNodes: () => nodes,
				edges: [],
				editNodes,
				addEdge,
				setEdges: vi.fn(),
				onError,
			}),
		);

		result.current.handleConnect({
			source: SOURCE_ID,
			target: TARGET_ID,
			sourceHandle: null,
			targetHandle: null,
		});

		expect(onError).toHaveBeenCalledTimes(1);
		expect(editNodes).not.toHaveBeenCalled();
		expect(addEdge).not.toHaveBeenCalled();
	});
});

/**
 * The canvas re-renders once per store write, so each connection operation must
 * write the affected nodes once: connect and disconnect used to write one node
 * at a time (`editNode` per submodel sibling, plus the source, plus the edge).
 */
describe("useTableConnect — one batch write per operation", () => {
	let notifications = 0;
	let unsubscribe: (() => void) | undefined;

	beforeEach(() => {
		canvasPersistStorage.cancel();
		notifications = 0;
		unsubscribe = useSolutionStore.subscribe(() => {
			notifications += 1;
		});
	});

	afterEach(() => {
		unsubscribe?.();
		unsubscribe = undefined;
		canvasPersistStorage.cancel();
	});

	/** Seeds the store and drops that write from the count. */
	function seed(nodes: Node<TableData>[], edges: Edge[]): void {
		seedStore(nodes, edges);
		notifications = 0;
	}

	function storeNode(id: string): Node<TableData> | undefined {
		return useSolutionStore.getState().nodes.find((node) => node.id === id);
	}

	function storeSubmodelIndex(id: string): number | undefined {
		return storeNode(id)?.data.submodelIndex;
	}

	it("connect: a source with three siblings costs at most two store writes", () => {
		const source = buildTable("orders", "orders", 0);
		const siblingOne = buildTable("items", "items", 0);
		const siblingTwo = buildTable("shipments", "shipments", 0);
		const siblingThree = buildTable("payments", "payments", 0);
		const target = buildTable("customers", "customers", 1);
		seed(
			[source, siblingOne, siblingTwo, siblingThree, target],
			[
				buildEdge("orders", "items"),
				buildEdge("items", "shipments"),
				buildEdge("shipments", "payments"),
			]
		);

		const wiring = storeWiring(useSolutionStore.getState().edges);
		const { result } = renderHook(() => useTableConnect(wiring));

		act(() => {
			result.current.handleConnect({
				source: "orders",
				target: "customers",
				sourceHandle: null,
				targetHandle: null,
			});
		});

		expect(notifications).toBe(2);
		// Same observable result as before: the FK column on the source and one
		// index shared by the whole merged submodel.
		expect(storeNode("orders")?.data.columns.map((column) => column.name)).toEqual(
			["orders_id", "customers_id"]
		);
		expect(
			storeNode("orders")?.data.columns[1]?.id
		).toBe("e-orders-customers");
		for (const id of ["orders", "items", "shipments", "payments", "customers"]) {
			expect(storeSubmodelIndex(id)).toBe(1);
		}
		expect(useSolutionStore.getState().edges).toHaveLength(4);
	});

	it("disconnect: one edge write and one node batch, indexes stay consistent", () => {
		const orders = buildTable("orders", "orders", 0);
		orders.data.columns.push({
			id: "e-orders-items",
			name: "items_id",
			type: "FOREIGN_KEY",
		});
		seed(
			[
				orders,
				buildTable("items", "items", 0),
				buildTable("shipments", "shipments", 0),
				buildTable("customers", "customers", 1),
				buildTable("payments", "payments", 1),
			],
			[
				buildEdge("orders", "items"),
				buildEdge("items", "shipments"),
				buildEdge("customers", "payments"),
			]
		);

		const wiring = storeWiring(useSolutionStore.getState().edges);
		const { result } = renderHook(() => useTableConnect(wiring));

		act(() => {
			result.current.handleDisconnect("e-orders-items");
		});

		expect(notifications).toBe(2);
		expect(
			useSolutionStore.getState().edges.map((edge) => edge.id)
		).toEqual(["e-items-shipments", "e-customers-payments"]);
		expect(storeNode("orders")?.data.columns.map((column) => column.id)).toEqual(
			["orders-aaaaaaa1"]
		);
		// The detached table gets a color of its own, not one that is in use.
		expect(storeSubmodelIndex("orders")).toBe(2);
		expect(storeSubmodelIndex("items")).toBe(0);
		expect(storeSubmodelIndex("shipments")).toBe(0);
		expect(storeSubmodelIndex("customers")).toBe(1);
		expect(storeSubmodelIndex("payments")).toBe(1);
	});

	it("remove: one edge write and one node batch, indexes stay consistent", () => {
		const orders = buildTable("orders", "orders", 0);
		orders.data.columns.push({
			id: "e-orders-legacy",
			name: "legacy_id",
			type: "FOREIGN_KEY",
		});
		seed(
			[
				orders,
				buildTable("items", "items", 0),
				buildTable("customers", "customers", 2),
				buildTable("payments", "payments", 2),
				buildTable("legacy", "legacy", 9),
			],
			[
				buildEdge("orders", "items"),
				buildEdge("customers", "payments"),
				buildEdge("orders", "legacy"),
			]
		);

		const wiring = storeWiring(useSolutionStore.getState().edges);
		const { result } = renderHook(() => useTableConnect(wiring));

		act(() => {
			result.current.handleNodeRemove("legacy");
		});

		expect(notifications).toBe(2);
		expect(
			useSolutionStore.getState().edges.map((edge) => edge.id)
		).toEqual(["e-orders-items", "e-customers-payments"]);
		// The columns that referenced the removed table are gone.
		expect(storeNode("orders")?.data.columns.map((column) => column.id)).toEqual(
			["orders-aaaaaaa1"]
		);
		// The component that lost the removed table keeps a color of its own; it
		// must not collide with the `customers`/`payments` submodel (index 2).
		expect(storeSubmodelIndex("orders")).toBe(3);
		expect(storeSubmodelIndex("items")).toBe(3);
		expect(storeSubmodelIndex("customers")).toBe(2);
		expect(storeSubmodelIndex("payments")).toBe(2);
	});
});
