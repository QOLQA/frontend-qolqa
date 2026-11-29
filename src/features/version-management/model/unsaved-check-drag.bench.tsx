import { bench, describe, vi } from "vitest";
import { act, renderHook } from "@testing-library/react";
import type { VersionFrontend } from "@fsd/entities/solution";
import { useSolutionStore } from "@fsd/entities/solution";
import {
	LARGE_SCHEMA_PRESET,
	buildLargeSchema,
} from "@fsd/entities/solution/lib/metrics/metrics.large-fixture";
import { useUnsavedCanvasWarning } from "./use-unsaved-canvas-warning";

/**
 * Drag benchmark for the unsaved-canvas warning (S10): seeds the real solution
 * store with the large fixture as the saved baseline, mounts the real hook and
 * simulates a 60-frame drag of one table through the store's own
 * `onNodesChange` action (position changes with `dragging: true`).
 *
 * Call counting: `hasUnsavedCanvasChanges` is mocked with a hoisted `vi.mock`
 * wrapper (see `vi.hoisted` below) that counts every invocation before calling
 * the real implementation. That is the only reliable way to count calls here:
 * spying on the module namespace object fails for ESM live bindings, and the
 * hook returns nothing observable, so no value identity could prove whether the
 * check ran.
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

const schema = buildLargeSchema(LARGE_SCHEMA_PRESET);
const draggedNode = schema.nodes[0];

/** The saved version the canvas starts from: identical nodes and edges. */
const savedVersion: VersionFrontend = {
	_id: "v1",
	solution_id: "bench",
	description: "bench v1.0",
	nodes: schema.nodes,
	edges: schema.edges,
};

function seedStores(): void {
	useSolutionStore.setState({
		id: "bench",
		selectedVersionId: "v1",
		versions: [savedVersion],
		nodes: schema.nodes,
		edges: schema.edges,
	});
}

function applyDragFrames(): void {
	for (let frame = 0; frame < DRAG_FRAMES; frame += 1) {
		act(() => {
			useSolutionStore.getState().onNodesChange([
				{
					id: draggedNode.id,
					type: "position",
					dragging: true,
					position: {
						x: draggedNode.position.x + frame * 4,
						y: draggedNode.position.y + frame * 3,
					},
				},
			]);
		});
	}
}

function mountWarning() {
	return renderHook(() => useUnsavedCanvasWarning());
}

/**
 * Runs the exact same simulation once and counts how many unsaved-canvas
 * checks it triggers (mount included, because the mount of the hook itself
 * must not evaluate the canvas).
 */
function measureCheckCount(): number {
	seedStores();
	const before = unsavedChecks.count;

	const { unmount } = mountWarning();
	applyDragFrames();
	unmount();

	return unsavedChecks.count - before;
}

const checksPerDrag = measureCheckCount();
const checksSummary = `${checksPerDrag} hasUnsavedCanvasChanges calls in ${DRAG_FRAMES} frames (mount included)`;

describe("unsaved-canvas check during a 60-frame drag (large preset)", () => {
	bench(`with useUnsavedCanvasWarning mounted — ${checksSummary}`, () => {
		seedStores();
		const { unmount } = mountWarning();
		applyDragFrames();
		unmount();
	});

	bench("store-only control (warning hook not mounted)", () => {
		seedStores();
		applyDragFrames();
	});

	bench("seed stores + mount the warning hook (no frames)", () => {
		seedStores();
		const { unmount } = mountWarning();
		unmount();
	});
});
