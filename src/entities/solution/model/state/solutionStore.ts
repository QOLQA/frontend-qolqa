"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { immer } from "zustand/middleware/immer";
import type { TableData, VersionFrontend } from "@fsd/entities/solution";
import { createDebouncedJSONStorage } from "@fsd/shared/lib/storage";
import {
	applyEdgeChanges,
	applyNodeChanges,
	type Edge,
	type EdgeChange,
	type Node,
	type NodeChange,
} from "@xyflow/react";

export type SolutionStore = {
	versions: VersionFrontend[];
	selectedVersionId: string;
	loadedSolutionId: string | null;
	nodes: Node<TableData>[];
	edges: Edge[];
	id: string;
	isChangingVersion: boolean;
	setId: (id: string) => void;
	setNodes: (nodes: Node<TableData>[]) => void;
	setEdges: (edges: Edge[]) => void;
	setVersions: (versions: VersionFrontend[]) => void;
	setSelectedVersionId: (id: string) => void;
	setLoadedSolutionId: (solutionId: string | null) => void;
	setIsChangingVersion: (isChanging: boolean) => void;
	addNode: (node: Node<TableData>) => void;
	addEdge: (edge: Edge) => void;
	editNode: (nodeId: string, newNode: Node<TableData>) => void;
	/**
	 * Replaces several nodes in one write (one notification, so one canvas
	 * re-render) instead of one `editNode` per affected node. Unknown ids are
	 * ignored, and a batch that would change nothing does not notify at all.
	 */
	editNodes: (updates: ReadonlyMap<string, Node<TableData>>) => void;
	removeNode: (nodeId: string) => void;
	removeEdge: (edgeId: string) => void;
	editEdge: (edgeId: string, newEdge: Edge) => void;
	onNodesChange: (changes: NodeChange<Node<TableData>>[]) => void;
	onEdgesChange: (changes: EdgeChange[]) => void;
	_hasHydrated: boolean;
	setHasHydrated: (hasHydrated: boolean) => void;
	/**
	 * True while the last canvas write to `localStorage` keeps failing, so the UI
	 * can warn that edits are not being persisted. UI state only: it is never
	 * stored (see `partialize`).
	 */
	canvasPersistenceFailed: boolean;
	setCanvasPersistenceFailed: (failed: boolean) => void;
};

/**
 * Subset of the canvas state kept in `localStorage`.
 */
export type PersistedCanvasState = {
	id: string;
	nodes: Node<TableData>[];
	edges: Edge[];
	selectedVersionId: string;
	loadedSolutionId: string | null;
	versions: VersionFrontend[];
};

/**
 * Canvas persistence: unsaved canvas edits are restored after a reload, so this
 * storage is a feature. It debounces the write so a drag frame does not
 * serialize and write nodes, edges and every saved version, and it flushes on
 * pagehide / hidden / beforeunload so nothing pending is lost. A write the
 * browser rejects (quota, blocked storage) stays pending and is retried, and
 * the failure is surfaced through the store so the user is warned instead of
 * losing edits silently.
 */
export const canvasPersistStorage = createDebouncedJSONStorage<PersistedCanvasState>(
	() => localStorage,
	{
		// `useSolutionStore` is initialized before this callback can run; the
		// store cannot hold the storage reference itself (persist needs it).
		onWriteError: () =>
			useSolutionStore.getState().setCanvasPersistenceFailed(true),
		onWriteRecovered: () =>
			useSolutionStore.getState().setCanvasPersistenceFailed(false),
	}
);

export const useSolutionStore = create<SolutionStore>()(
	persist(
		immer((set, get) => ({
			nodes: [],
			edges: [],
			id: "",
			versions: [],
			selectedVersionId: "",
			loadedSolutionId: null,
			isChangingVersion: false,
			setSelectedVersionId: (id) => {
				set((state) => {
					state.selectedVersionId = id;
				});
			},
			setLoadedSolutionId: (solutionId) => {
				set((state) => {
					state.loadedSolutionId = solutionId;
				});
			},
			setIsChangingVersion: (isChanging) => {
				set((state) => {
					state.isChangingVersion = isChanging;
				});
			},
			setId: (id) => {
				set((state) => {
					state.id = id;
				});
			},
			setNodes: (nodes) => {
				set((state) => {
					state.nodes = nodes;
				});
			},
			setEdges: (edges) => {
				set((state) => {
					state.edges = edges;
				});
			},
			setVersions: (versions) => {
				set((state) => {
					state.versions = versions;
				});
			},
			addNode: (node) => {
				set((state) => {
					state.nodes.push(node);
				});
			},
			addEdge: (edge) => {
				set((state) => {
					state.edges.push(edge);
				});
			},
			editNode: (nodeId, newNode) => {
				set((state) => {
					const index = state.nodes.findIndex((node) => node.id === nodeId);
					if (index !== -1) {
						state.nodes[index] = newNode;
					}
				});
			},
			editNodes: (updates) => {
				if (updates.size === 0) return;

				const { nodes } = get();
				let changed = false;
				const nextNodes = nodes.map((node) => {
					const updated = updates.get(node.id);
					if (!updated || updated === node) return node;
					changed = true;
					return updated;
				});
				if (!changed) return;

				set({ nodes: nextNodes });
			},
			removeNode: (nodeId) => {
				set((state) => {
					state.nodes = state.nodes.filter((n) => n.id !== nodeId);
				});
			},
			removeEdge: (edgeId) => {
				set((state) => {
					state.edges = state.edges.filter((e) => e.id !== edgeId);
				});
			},
			editEdge: (edgeId, newEdge) => {
				set((state) => {
					const index = state.edges.findIndex((edge) => edge.id === edgeId);
					if (index !== -1) {
						state.edges[index] = newEdge;
					}
				});
			},
			onNodesChange: (changes: NodeChange<Node<TableData>>[]) => {
				set((state) => {
					state.nodes = applyNodeChanges<Node<TableData>>(changes, state.nodes);
				});
			},
			onEdgesChange: (changes: EdgeChange[]) => {
				set({
					edges: applyEdgeChanges(changes, get().edges),
				});
			},
			_hasHydrated: false,
			setHasHydrated: (hasHydrated) => set({ _hasHydrated: hasHydrated }),
			canvasPersistenceFailed: false,
			setCanvasPersistenceFailed: (failed) =>
				set({ canvasPersistenceFailed: failed }),
		})),
		{
			name: "canvas-storage",
			storage: canvasPersistStorage,
			partialize: (state) => ({
				id: state.id,
				nodes: state.nodes,
				edges: state.edges,
				selectedVersionId: state.selectedVersionId,
				loadedSolutionId: state.loadedSolutionId,
				versions: state.versions,
			}),
			onRehydrateStorage: () => (state) => {
				state?.setHasHydrated(true);
			},
		},
	),
);
