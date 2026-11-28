import { useCallback } from "react";
import type { Node } from "@xyflow/react";
import { removeColumnFromTree } from "@fsd/entities/table/lib";
import type { TableData } from "@fsd/entities/solution";
import { findRootNodeByColumnId } from "./find-root-node";
import type { GetNodes } from "./store-nodes";

interface UseDeleteAttributeParams {
	getNodes: GetNodes;
	editNode: (nodeId: string, newNode: Node<TableData>) => void;
}

export const useDeleteAttribute = ({
	getNodes,
	editNode,
}: UseDeleteAttributeParams) => {
	return useCallback(
		(columnId: string) => {
			const rootNode = findRootNodeByColumnId(getNodes(), columnId);
			if (!rootNode) return;

			editNode(rootNode.id, {
				...rootNode,
				data: removeColumnFromTree(rootNode.data, columnId),
			});
		},
		[getNodes, editNode],
	);
};
