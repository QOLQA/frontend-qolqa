import { bench, describe, vi } from "vitest";
import type { Node, NodeChange } from "@xyflow/react";
import type { TableData, VersionFrontend } from "@fsd/entities/solution";
import {
	LARGE_SCHEMA_PRESET,
	buildLargeSchema,
} from "@fsd/entities/solution/lib/metrics/metrics.large-fixture";
import { useSolutionStore } from "./solutionStore";

/**
 * Persistence drag benchmark: seeds `useSolutionStore` with the large metrics
 * fixture (plus a few saved versions holding full graphs, which the canvas
 * persist config partializes together with nodes and edges) and simulates a
 * 60-frame drag of one table through the store's own `onNodesChange` action
 * (position changes with `dragging: true`).
 *
 * It measures the mean ms of that drag and reports, in the benchmark name, how
 * many `localStorage.setItem` calls the drag performs. Every store `set` goes
 * through zustand `persist`, so before the debounced storage helper each frame
 * serialized nodes + edges + versions and wrote localStorage.
 *
 * `localStorage.setItem` is counted with a spy on `Storage.prototype` (jsdom
 * runs with `--no-experimental-webstorage`, see the bench command). One
 * controlled drag is simulated first to obtain the count, and the count is
 * embedded in the benchmark name because `bench` must not log.
 */

const DRAG_FRAMES = 60;
const VERSIONS = 3;

const schema = buildLargeSchema(LARGE_SCHEMA_PRESET);
const draggedNode = schema.nodes[0];

const versions: VersionFrontend[] = Array.from(
	{ length: VERSIONS },
	(_unused, index) => ({
		_id: `version_${index}`,
		description: `version ${index}`,
		solution_id: "solution_bench",
		nodes: schema.nodes.map((node) => ({
			...node,
			position: { x: node.position.x + index, y: node.position.y + index },
		})),
		edges: schema.edges,
	})
);

const writes = { count: 0 };
const originalSetItem = Storage.prototype.setItem;

vi.spyOn(Storage.prototype, "setItem").mockImplementation(function spy(
	this: Storage,
	key: string,
	value: string
) {
	writes.count += 1;
	originalSetItem.call(this, key, value);
});

function seedStore(): void {
	useSolutionStore.setState({
		id: "solution_bench",
		nodes: schema.nodes,
		edges: schema.edges,
		versions,
		selectedVersionId: versions[0]._id,
		loadedSolutionId: "solution_bench",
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

function countDragWrites(): number {
	seedStore();
	writes.count = 0;
	applyDragFrames();
	return writes.count;
}

const dragWrites = countDragWrites();
const dragLabel = `60-frame drag of one table (large preset) — ${dragWrites} localStorage.setItem calls during the drag`;

describe("canvas store persistence during drag", () => {
	bench(dragLabel, () => {
		seedStore();
		applyDragFrames();
	});

	bench("seed the store only (no frames)", () => {
		seedStore();
	});
});
