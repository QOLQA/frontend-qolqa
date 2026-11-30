import { useCallback } from "react";
import type { Node } from "@xyflow/react";
import { removeTableFromTree } from "@fsd/entities/table/lib";
import type { TableData } from "@fsd/entities/solution";
import { findRootNodeByTableId } from "./find-root-node";
import type { GetNodes } from "./store-nodes";

interface UseDeleteTableParams {
	getNodes: GetNodes;
	editNode: (nodeId: string, newNode: Node<TableData>) => void;
	removeNode: (nodeId: string) => void;
	handleNodeRemove: (nodeId: string) => void;
}

export const useDeleteTable = ({
	getNodes,
	editNode,
	removeNode,
	handleNodeRemove,
}: UseDeleteTableParams) => {
	const handleDeleteTable = useCallback(
		(tableId: string) => {
			const nodes = getNodes();
			const rootNode = findRootNodeByTableId(nodes, tableId);
			if (!rootNode) return;

			if (rootNode.id === tableId) {
				// Before the node leaves the store: `handleNodeRemove` reads the live
				// nodes and needs the removed table to find its edges and neighbours.
				handleNodeRemove(tableId);
				removeNode(tableId);
				return;
			}

			editNode(rootNode.id, {
				...rootNode,
				data: removeTableFromTree(rootNode.data, tableId),
			});
			handleNodeRemove(tableId);
		},
		[getNodes, editNode, removeNode, handleNodeRemove],
	);

	return { handleDeleteTable };
};
