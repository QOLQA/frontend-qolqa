import { useCallback } from "react";
import type { Edge, Connection, Node } from "@xyflow/react";
import type { SolutionStore, TableData } from "@fsd/entities/solution";
import type { GetNodes } from "./store-nodes";
import {
	collectSubmodelIndexUpdates,
	existsConnection,
} from "@fsd/entities/table/lib";

type EditNodes = SolutionStore["editNodes"];

interface UseTableConnectProps {
	getNodes: GetNodes;
	edges: Edge[];
	editNodes: EditNodes;
	addEdge?: (edge: Edge) => void;
	setEdges: (edges: Edge[]) => void;
	onError?: () => void;
}

const withColumns = (
	node: Node<TableData>,
	columns: TableData["columns"]
): Node<TableData> => ({ ...node, data: { ...node.data, columns } });

/**
 * Connection operations of the canvas.
 *
 * Every operation writes the affected nodes through a single `editNodes` call:
 * the canvas re-renders once per store write, so the previous `editNode` per
 * submodel sibling made connect, disconnect and removal cost one re-render per
 * affected table (S13).
 */
export const useTableConnect = ({
	getNodes,
	edges,
	editNodes,
	addEdge,
	setEdges,
	onError,
}: UseTableConnectProps) => {
	const handleConnect = useCallback(
		(params: Connection) => {
			const nodes = getNodes();
			const sourceNode = nodes.find(
				(node) => node.id === params.source
			) as Node<TableData>;
			const targetNode = nodes.find(
				(node) => node.id === params.target
			) as Node<TableData>;

			if (!sourceNode || !targetNode) return;

			if (existsConnection(sourceNode.data, targetNode.data)) {
				onError?.();
				return;
			}

			const newEdge: Edge = {
				id: `e-${sourceNode.id}-${targetNode.id}`,
				source: sourceNode.id,
				target: targetNode.id,
			};
			const mergedSubmodelIndex = targetNode.data.submodelIndex ?? 0;
			const updates = collectSubmodelIndexUpdates(
				nodes,
				[...edges, newEdge],
				[{ nodeId: targetNode.id, submodelIndex: mergedSubmodelIndex }]
			);

			const updatedSource = updates.get(sourceNode.id) ?? sourceNode;
			updates.set(
				sourceNode.id,
				withColumns(updatedSource, [
					...updatedSource.data.columns,
					{
						id: `e-${sourceNode.id}-${targetNode.id}`,
						name: `${targetNode.data.label}_id`,
						type: "FOREIGN_KEY",
					},
				])
			);

			editNodes(updates);
			addEdge?.(newEdge);
		},
		[addEdge, edges, editNodes, getNodes, onError]
	);

	const handleDisconnect = useCallback(
		(edgeId: string) => {
			const edge = edges.find((current) => current.id === edgeId);
			if (!edge) return;

			const nodes = getNodes();
			const sourceNode = nodes.find(
				(node) => node.id === edge.source
			) as Node<TableData>;
			const targetNode = nodes.find(
				(node) => node.id === edge.target
			) as Node<TableData>;

			const filteredEdges = edges.filter((current) => current.id !== edgeId);
			setEdges(filteredEdges);

			if (!sourceNode || !targetNode) return;

			// The source side may have been left without a path back to the rest of
			// the diagram: it becomes a submodel of its own with an unused index.
			const updates = collectSubmodelIndexUpdates(nodes, filteredEdges, [
				{ nodeId: sourceNode.id, freshIndex: true },
			]);

			const foreignKeyColumnId = `e-${sourceNode.id}-${targetNode.id}`;
			const updatedSource = updates.get(sourceNode.id) ?? sourceNode;
			const remainingColumns = updatedSource.data.columns.filter(
				(column) => column.id !== foreignKeyColumnId
			);
			if (remainingColumns.length !== updatedSource.data.columns.length) {
				updates.set(
					sourceNode.id,
					withColumns(updatedSource, remainingColumns)
				);
			}

			if (updates.size > 0) editNodes(updates);
		},
		[edges, editNodes, getNodes, setEdges]
	);

	const handleNodeRemove = useCallback(
		(nodeId: string) => {
			const nodes = getNodes();
			const nodeToRemove = nodes.find((node) => node.id === nodeId);
			// A nested table id has no node of its own and no edges: nothing to move.
			if (!nodeToRemove) return;

			const connectedEdges = edges.filter(
				(edge) => edge.source === nodeId || edge.target === nodeId
			);
			if (connectedEdges.length === 0) return;

			const filteredEdges = edges.filter(
				(edge) => edge.source !== nodeId && edge.target !== nodeId
			);
			const remainingNodes = nodes.filter((node) => node.id !== nodeId);

			// The neighbours of the removed table may now belong to different
			// components; each one gets an unused index, computed once over the
			// final graph instead of one breadth-first walk per neighbour.
			const updates = collectSubmodelIndexUpdates(
				remainingNodes,
				filteredEdges,
				connectedEdges.map((edge) => ({
					nodeId: edge.source === nodeId ? edge.target : edge.source,
					freshIndex: true as const,
				}))
			);

			// Columns that referenced the removed table are gone with it.
			for (const node of remainingNodes) {
				const updated = updates.get(node.id) ?? node;
				const remainingColumns = updated.data.columns.filter(
					(column) => !column.id.includes(`-${nodeId}`)
				);
				if (remainingColumns.length === updated.data.columns.length) continue;
				updates.set(node.id, withColumns(updated, remainingColumns));
			}

			setEdges(filteredEdges);
			if (updates.size > 0) editNodes(updates);
		},
		[edges, editNodes, getNodes, setEdges]
	);

	return { handleConnect, handleDisconnect, handleNodeRemove };
};
