import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, renderHook } from "@testing-library/react";
import type { Node, NodeChange } from "@xyflow/react";
import {
	type TableData,
	type VersionFrontend,
	useSolutionStore,
} from "@fsd/entities/solution";
import { useUnsavedCanvasWarning } from "./use-unsaved-canvas-warning";

/**
 * Behavior contract of the leave-page warning (S10): the unsaved-changes check
 * must not run while the canvas changes (a drag produces one store change per
 * frame), the browser warning must still be shown for exactly the same states
 * as before, and the listener must be cleaned up on unmount.
 *
 * `hasUnsavedCanvasChanges` is wrapped with a counting mock so the number of
 * checks is observable through the public behavior.
 */
const unsavedChecks = vi.hoisted(() => ({ count: 0 }));

vi.mock("../lib/canvas-changes", async (importOriginal) => {
	const actual =
		await importOriginal<typeof import("../lib/canvas-changes")>();

	type SolutionState = Parameters<typeof actual.hasUnsavedCanvasChanges>[0];

	return {
		...actual,
		hasUnsavedCanvasChanges: (state: SolutionState) => {
			unsavedChecks.count += 1;
			return actual.hasUnsavedCanvasChanges(state);
		},
	};
});

const DRAG_FRAMES = 60;
const LAST_FRAME = DRAG_FRAMES - 1;

function makeNode(id: string, x: number): Node<TableData> {
	return {
		id,
		type: "table",
		position: { x, y: 0 },
		data: {
			id,
			label: id,
			columns: [{ id: "name", name: "name", type: "STRING" }],
		},
	};
}

function makeSavedNodes(): Node<TableData>[] {
	return [makeNode("customers", 0), makeNode("orders", 200)];
}

function seedStore(): void {
	const savedNodes = makeSavedNodes();
	const version: VersionFrontend = {
		_id: "v1",
		solution_id: "project",
		description: "project v1.0",
		nodes: savedNodes,
		edges: [],
	};
	const state = useSolutionStore.getState();
	state.setId("project");
	state.setVersions([version]);
	state.setNodes(structuredClone(savedNodes));
	state.setEdges([]);
	state.setSelectedVersionId("v1");
}

function dragFrames(): void {
	for (let frame = 0; frame < DRAG_FRAMES; frame += 1) {
		const change: NodeChange<Node<TableData>> = {
			id: "customers",
			type: "position",
			dragging: true,
			position: { x: frame * 4, y: frame * 3 },
		};
		act(() => {
			useSolutionStore.getState().onNodesChange([change]);
		});
	}
}

function dispatchBeforeUnload(): BeforeUnloadEvent {
	const event = new Event("beforeunload", { cancelable: true });
	window.dispatchEvent(event);
	return event as BeforeUnloadEvent;
}

/**
 * jsdom implements the legacy `Event.returnValue` per spec: its setter only
 * cancels on `false` and its getter reports `!defaultPrevented`, so a prevented
 * unload reads back as `false`. Both signals are asserted.
 */
function expectUnloadBlocked(event: BeforeUnloadEvent): void {
	expect(event.defaultPrevented).toBe(true);
	expect(event.returnValue).toBe(false);
}

function expectUnloadAllowed(event: BeforeUnloadEvent): void {
	expect(event.defaultPrevented).toBe(false);
	expect(event.returnValue).toBe(true);
}

beforeEach(() => {
	unsavedChecks.count = 0;
	seedStore();
});

describe("useUnsavedCanvasWarning", () => {
	it("does not check for unsaved changes while the canvas is dragged", () => {
		const { unmount } = renderHook(() => useUnsavedCanvasWarning());

		dragFrames();

		expect(unsavedChecks.count).toBe(0);
		expect(useSolutionStore.getState().nodes[0].position).toEqual({
			x: LAST_FRAME * 4,
			y: LAST_FRAME * 3,
		});
		unmount();
	});

	it("does not re-render on store changes", () => {
		let renders = 0;
		const { unmount } = renderHook(() => {
			renders += 1;
			useUnsavedCanvasWarning();
		});
		expect(renders).toBe(1);

		dragFrames();

		expect(renders).toBe(1);
		unmount();
	});

	it("prevents the unload after an edit made after mount", () => {
		const { unmount } = renderHook(() => useUnsavedCanvasWarning());

		act(() => {
			useSolutionStore.getState().onNodesChange([
				{
					id: "customers",
					type: "position",
					dragging: false,
					position: { x: 40, y: 30 },
				},
			]);
		});

		expectUnloadBlocked(dispatchBeforeUnload());
		unmount();
	});

	it("does not prevent the unload when the canvas equals the saved version", () => {
		const { unmount } = renderHook(() => useUnsavedCanvasWarning());

		expectUnloadAllowed(dispatchBeforeUnload());
		unmount();
	});

	it("does not prevent the unload for a selection-only change", () => {
		const { unmount } = renderHook(() => useUnsavedCanvasWarning());

		act(() => {
			useSolutionStore.getState().onNodesChange([
				{ id: "customers", type: "select", selected: true },
			]);
		});

		expectUnloadAllowed(dispatchBeforeUnload());
		unmount();
	});

	it("stops preventing the unload once unmounted", () => {
		const { unmount } = renderHook(() => useUnsavedCanvasWarning());
		act(() => {
			useSolutionStore.getState().onNodesChange([
				{
					id: "customers",
					type: "position",
					dragging: false,
					position: { x: 40, y: 30 },
				},
			]);
		});
		expectUnloadBlocked(dispatchBeforeUnload());

		unmount();

		expectUnloadAllowed(dispatchBeforeUnload());
	});
});
