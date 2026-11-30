import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Node, NodeChange } from "@xyflow/react";
import type { TableData, VersionFrontend } from "@fsd/entities/solution";
import {
	buildLargeSchema,
} from "@fsd/entities/solution/lib/metrics/metrics.large-fixture";
import { canvasPersistStorage, useSolutionStore } from "./solutionStore";

/**
 * Behaviour of the canvas persist config under the debounced storage:
 * a drag burst costs one serialization + one `localStorage` write, the stored
 * value still round-trips to exactly the partialized canvas fields, and unsaved
 * canvas edits still survive a reload (restored through
 * `persist.rehydrate()`).
 *
 * Persistence here is a feature, not an optimization: `useInitializeDiagram`
 * only applies loader data when the stored solution id differs, so whatever this
 * storage keeps is what the user sees after a refresh.
 */

const STORAGE_KEY = "canvas-storage";
const DEBOUNCE_MS = 300;
const DRAG_FRAMES = 60;

const schema = buildLargeSchema({
	collections: 5,
	minColumns: 2,
	maxColumns: 3,
	edges: 4,
	queries: 1,
	maxNestedDepth: 2,
	maxNestedPerTable: 1,
	isolatedCollections: 1,
});

const versions: VersionFrontend[] = [
	{
		_id: "version_0",
		description: "version 0",
		solution_id: "solution_persist",
		nodes: schema.nodes,
		edges: schema.edges,
	},
	{
		_id: "version_1",
		description: "version 1",
		solution_id: "solution_persist",
		nodes: schema.nodes.map((node) => ({
			...node,
			position: { x: node.position.x + 40, y: node.position.y + 40 },
		})),
		edges: schema.edges,
	},
];

const draggedNode = schema.nodes[0];

function seedStore(): void {
	useSolutionStore.setState({
		id: "solution_persist",
		nodes: schema.nodes,
		edges: schema.edges,
		versions,
		selectedVersionId: versions[0]._id,
		loadedSolutionId: "solution_persist",
	});
}

function dragChanges(frame: number): NodeChange<Node<TableData>>[] {
	return [
		{
			id: draggedNode.id,
			type: "position",
			dragging: true,
			position: {
				x: draggedNode.position.x + frame * 4,
				y: draggedNode.position.y + frame * 3,
			},
		},
	];
}

function applyDragFrames(): void {
	for (let frame = 0; frame < DRAG_FRAMES; frame += 1) {
		useSolutionStore.getState().onNodesChange(dragChanges(frame));
	}
}

function lastFramePosition(): { x: number; y: number } {
	const frame = DRAG_FRAMES - 1;
	return {
		x: draggedNode.position.x + frame * 4,
		y: draggedNode.position.y + frame * 3,
	};
}

function canvasWrites(setItem: ReturnType<typeof vi.spyOn>): number {
	return setItem.mock.calls.filter(
		([key]: unknown[]) => key === STORAGE_KEY
	).length;
}

type PersistedCanvas = {
	state: {
		id: string;
		nodes: Node<TableData>[];
		edges: typeof schema.edges;
		selectedVersionId: string;
		loadedSolutionId: string | null;
		versions: VersionFrontend[];
	};
	version?: number;
};

function readPersistedCanvas(): PersistedCanvas {
	const raw = localStorage.getItem(STORAGE_KEY);
	if (raw === null) throw new Error(`${STORAGE_KEY} was not written`);

	return JSON.parse(raw) as PersistedCanvas;
}

describe("canvas store persistence", () => {
	beforeEach(() => {
		vi.useFakeTimers();
		canvasPersistStorage.cancel();
		localStorage.clear();
		useSolutionStore.setState({
			id: "",
			nodes: [],
			edges: [],
			versions: [],
			selectedVersionId: "",
			loadedSolutionId: null,
			canvasPersistenceFailed: false,
		});
	});

	afterEach(() => {
		canvasPersistStorage.cancel();
		localStorage.clear();
		vi.useRealTimers();
		vi.restoreAllMocks();
	});

	it("is the storage the store persists with", () => {
		expect(useSolutionStore.persist.getOptions().storage).toBe(
			canvasPersistStorage
		);
	});

	it("writes localStorage once after the debounce for a 60 frame drag", () => {
		const setItem = vi.spyOn(Storage.prototype, "setItem");

		seedStore();
		setItem.mockClear();

		applyDragFrames();
		expect(canvasWrites(setItem)).toBe(0);
		expect(localStorage.getItem(STORAGE_KEY)).toBeNull();

		vi.advanceTimersByTime(DEBOUNCE_MS - 1);
		expect(canvasWrites(setItem)).toBe(0);

		vi.advanceTimersByTime(1);
		expect(canvasWrites(setItem)).toBe(1);
		expect(localStorage.getItem(STORAGE_KEY)).not.toBeNull();

		vi.advanceTimersByTime(DEBOUNCE_MS);
		expect(canvasWrites(setItem)).toBe(1);
	});

	it("round-trips the written value to exactly the partialized canvas fields", () => {
		seedStore();
		applyDragFrames();
		vi.advanceTimersByTime(DEBOUNCE_MS);

		const persisted = readPersistedCanvas();

		expect(Object.keys(persisted.state).sort()).toEqual([
			"edges",
			"id",
			"loadedSolutionId",
			"nodes",
			"selectedVersionId",
			"versions",
		]);
		expect(Object.keys(persisted)).toEqual(["state", "version"]);
		expect(persisted.state.id).toBe("solution_persist");
		expect(persisted.state.loadedSolutionId).toBe("solution_persist");
		expect(persisted.state.selectedVersionId).toBe(versions[0]._id);
		expect(persisted.state.edges).toEqual(schema.edges);
		expect(persisted.state.versions).toHaveLength(2);
		expect(persisted.state.versions[1].nodes).toHaveLength(
			versions[1].nodes.length
		);
		expect(
			persisted.state.nodes.find((node) => node.id === draggedNode.id)
				?.position
		).toEqual(lastFramePosition());

		expect(persisted.state).not.toHaveProperty("isChangingVersion");
		expect(persisted.state).not.toHaveProperty("_hasHydrated");
		expect(persisted.state).not.toHaveProperty("onNodesChange");
		expect(persisted.state).not.toHaveProperty("setNodes");
	});

	it("persists the latest canvas state when the page is hidden mid-burst", () => {
		seedStore();
		applyDragFrames();

		expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
		window.dispatchEvent(new Event("pagehide"));

		const persisted = readPersistedCanvas();
		expect(
			persisted.state.nodes.find((node) => node.id === draggedNode.id)
				?.position
		).toEqual(lastFramePosition());

		vi.advanceTimersByTime(DEBOUNCE_MS);
		expect(
			readPersistedCanvas().state.nodes.find(
				(node) => node.id === draggedNode.id
			)?.position
		).toEqual(lastFramePosition());
	});

	it("keeps the latest canvas state pending while writes fail and clears the failure flag once a write succeeds", () => {
		const originalSetItem = Storage.prototype.setItem;
		const failure = { active: true };
		vi.spyOn(Storage.prototype, "setItem").mockImplementation(function (
			this: Storage,
			key: string,
			value: string
		) {
			if (failure.active) {
				throw new DOMException("Quota exceeded", "QuotaExceededError");
			}
			originalSetItem.call(this, key, value);
		});

		seedStore();
		applyDragFrames();
		expect(useSolutionStore.getState().canvasPersistenceFailed).toBe(false);

		vi.advanceTimersByTime(DEBOUNCE_MS);

		expect(useSolutionStore.getState().canvasPersistenceFailed).toBe(true);
		expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
		// Nothing was dropped: the failed snapshot is still pending, so a reload
		// inside this window would still restore the unsaved edits.
		expect(canvasPersistStorage.getItem(STORAGE_KEY)).toMatchObject({
			state: { loadedSolutionId: "solution_persist" },
		});

		failure.active = false;
		vi.advanceTimersByTime(DEBOUNCE_MS);

		expect(useSolutionStore.getState().canvasPersistenceFailed).toBe(false);
		const persisted = readPersistedCanvas();
		expect(
			persisted.state.nodes.find((node) => node.id === draggedNode.id)
				?.position
		).toEqual(lastFramePosition());
		// The failure flag is UI state, never part of the stored canvas.
		expect(persisted.state).not.toHaveProperty("canvasPersistenceFailed");
	});

	it("does not set the flag on a healthy write and never stores it", () => {
		seedStore();
		vi.advanceTimersByTime(DEBOUNCE_MS);

		expect(useSolutionStore.getState().canvasPersistenceFailed).toBe(false);
		const raw = localStorage.getItem(STORAGE_KEY) ?? "";
		expect(raw).not.toBe("");
		expect(raw).not.toContain("canvasPersistenceFailed");
	});

	it("exposes the failure flag through a store action that is never persisted", () => {
		useSolutionStore.getState().setCanvasPersistenceFailed(true);
		expect(useSolutionStore.getState().canvasPersistenceFailed).toBe(true);

		vi.advanceTimersByTime(DEBOUNCE_MS);

		const raw = localStorage.getItem(STORAGE_KEY) ?? "{}";
		expect(raw).not.toContain("canvasPersistenceFailed");
	});

	it("lets a reload-style store hydrate the pending failed snapshot", () => {
		const originalSetItem = Storage.prototype.setItem;
		const failure = { active: true };
		vi.spyOn(Storage.prototype, "setItem").mockImplementation(function (
			this: Storage,
			key: string,
			value: string
		) {
			if (failure.active) {
				throw new DOMException("blocked", "SecurityError");
			}
			originalSetItem.call(this, key, value);
		});

		seedStore();
		vi.advanceTimersByTime(DEBOUNCE_MS);
		expect(useSolutionStore.getState().canvasPersistenceFailed).toBe(true);
		expect(localStorage.getItem(STORAGE_KEY)).toBeNull();

		// A second store sharing the same storage stands in for a reload: the
		// failed snapshot must still hydrate while nothing reached localStorage.
		const reloaded = create<{
			nodes: Node<TableData>[];
			edges: typeof schema.edges;
		}>()(
			persist(
				(): { nodes: Node<TableData>[]; edges: typeof schema.edges } => ({
					nodes: [],
					edges: [],
				}),
				{ name: STORAGE_KEY, storage: canvasPersistStorage }
			)
		);
		expect(reloaded.getState().nodes).toHaveLength(schema.nodes.length);
		expect(reloaded.getState().edges).toHaveLength(schema.edges.length);

		failure.active = false;
		canvasPersistStorage.flush();

		expect(useSolutionStore.getState().canvasPersistenceFailed).toBe(false);
		const parsed = readPersistedCanvas();
		expect(Object.keys(parsed.state).sort()).toEqual([
			"edges",
			"id",
			"loadedSolutionId",
			"nodes",
			"selectedVersionId",
			"versions",
		]);
	});

	it("restores unsaved canvas edits from localStorage after a reload", async () => {
		seedStore();
		applyDragFrames();
		vi.advanceTimersByTime(DEBOUNCE_MS);

		const snapshot = localStorage.getItem(STORAGE_KEY);
		if (snapshot === null) throw new Error(`${STORAGE_KEY} was not written`);

		// Reload: the in-memory store starts empty and nothing is pending, while
		// localStorage keeps the snapshot written before the page unloaded.
		useSolutionStore.setState({
			id: "",
			nodes: [],
			edges: [],
			versions: [],
			selectedVersionId: "",
			loadedSolutionId: null,
		});
		canvasPersistStorage.cancel();
		localStorage.setItem(STORAGE_KEY, snapshot);
		expect(useSolutionStore.getState().nodes).toHaveLength(0);

		await useSolutionStore.persist.rehydrate();

		const restored = useSolutionStore.getState();
		expect(restored.nodes).toHaveLength(schema.nodes.length);
		expect(
			restored.nodes.find((node) => node.id === draggedNode.id)?.position
		).toEqual(lastFramePosition());
		expect(restored.edges).toEqual(schema.edges);
		expect(restored.id).toBe("solution_persist");
		expect(restored.selectedVersionId).toBe(versions[0]._id);
		expect(restored.loadedSolutionId).toBe("solution_persist");
		expect(restored.versions).toHaveLength(2);
		expect(restored._hasHydrated).toBe(true);
	});
});
