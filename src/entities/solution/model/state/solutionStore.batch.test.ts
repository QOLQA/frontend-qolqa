import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { Node } from "@xyflow/react";
import type { TableData } from "@fsd/entities/solution";
import { canvasPersistStorage, useSolutionStore } from "./solutionStore";

function buildNode(id: string, submodelIndex: number): Node<TableData> {
	return {
		id,
		type: "table",
		position: { x: 0, y: 0 },
		data: {
			id,
			label: id,
			columns: [],
			nestedTables: [],
			submodelIndex,
		},
	};
}

/**
 * `editNodes` batches several node replacements into one store write so a
 * connect / disconnect / removal does not re-render the canvas once per
 * affected node.
 */
describe("useSolutionStore — editNodes batching", () => {
	let notifications = 0;
	let unsubscribe: (() => void) | undefined;

	beforeEach(() => {
		canvasPersistStorage.cancel();
		useSolutionStore.setState({
			nodes: [buildNode("a", 0), buildNode("b", 0), buildNode("c", 1)],
			edges: [],
		});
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

	function currentNode(id: string): Node<TableData> | undefined {
		return useSolutionStore.getState().nodes.find((node) => node.id === id);
	}

	it("replaces every listed node with a single notification", () => {
		const original = useSolutionStore.getState().nodes;
		const updatedA = buildNode("a", 2);
		const updatedB = buildNode("b", 2);

		useSolutionStore.getState().editNodes(
			new Map([
				["a", updatedA],
				["b", updatedB],
			])
		);

		expect(notifications).toBe(1);
		expect(currentNode("a")).toBe(updatedA);
		expect(currentNode("b")).toBe(updatedB);
		// Untouched nodes keep their identity so they are not re-rendered.
		expect(currentNode("c")).toBe(original[2]);
	});

	it("ignores unknown ids", () => {
		const original = useSolutionStore.getState().nodes;

		useSolutionStore.getState().editNodes(
			new Map([["missing", buildNode("missing", 9)]])
		);

		expect(notifications).toBe(0);
		expect(useSolutionStore.getState().nodes).toBe(original);
	});

	it("writes known ids and ignores the unknown ones in the same batch", () => {
		const updatedB = buildNode("b", 3);

		useSolutionStore.getState().editNodes(
			new Map([
				["missing", buildNode("missing", 9)],
				["b", updatedB],
			])
		);

		expect(notifications).toBe(1);
		expect(currentNode("b")).toBe(updatedB);
		expect(useSolutionStore.getState().nodes).toHaveLength(3);
	});

	it("does not notify for an empty update map", () => {
		const original = useSolutionStore.getState().nodes;

		useSolutionStore.getState().editNodes(new Map());

		expect(notifications).toBe(0);
		expect(useSolutionStore.getState().nodes).toBe(original);
	});

	it("does not notify when no listed node would change", () => {
		const original = useSolutionStore.getState().nodes;

		useSolutionStore.getState().editNodes(
			new Map([["a", original[0] as Node<TableData>]])
		);

		expect(notifications).toBe(0);
		expect(useSolutionStore.getState().nodes).toBe(original);
	});
});

describe("useSolutionStore — editNode is unchanged", () => {
	let notifications = 0;
	let unsubscribe: (() => void) | undefined;

	beforeEach(() => {
		canvasPersistStorage.cancel();
		useSolutionStore.setState({
			nodes: [buildNode("a", 0), buildNode("b", 0)],
			edges: [],
		});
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

	it("still replaces one node and notifies once", () => {
		const original = useSolutionStore.getState().nodes;
		const updatedA = buildNode("a", 5);

		useSolutionStore.getState().editNode("a", updatedA);

		expect(notifications).toBe(1);
		expect(useSolutionStore.getState().nodes[0]).toBe(updatedA);
		expect(useSolutionStore.getState().nodes[1]).toBe(original[1]);
	});

	it("still ignores an unknown node id", () => {
		const original = useSolutionStore.getState().nodes;

		useSolutionStore.getState().editNode("missing", buildNode("missing", 5));

		expect(useSolutionStore.getState().nodes).toBe(original);
	});
});
