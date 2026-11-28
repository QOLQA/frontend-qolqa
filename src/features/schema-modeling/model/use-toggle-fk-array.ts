import type { Node } from "@xyflow/react";
import type { TableData } from "@fsd/entities/solution";
import type { GetNodes } from "./store-nodes";

interface UseToggleFkArrayParams {
	nodeId: string;
	getNodes: GetNodes;
	editNode: (nodeId: string, newNode: Node<TableData>) => void;
}

export const useToggleFkArray = ({
	nodeId,
	getNodes,
	editNode,
}: UseToggleFkArrayParams) => {
	const handleToggle = (columnId: string) => {
		const node = getNodes().find((n) => n.id === nodeId);
		if (!node) return;

		const updatedNode = structuredClone(node);
		const col = updatedNode.data.columns.find((c) => c.id === columnId);
		if (!col) return;

		if (col.type !== "FOREIGN_KEY" && col.type !== "FOREIGN_KEY_ARRAY") return;

		col.type =
			col.type === "FOREIGN_KEY_ARRAY" ? "FOREIGN_KEY" : "FOREIGN_KEY_ARRAY";

		editNode(nodeId, updatedNode);
	};

	return { handleToggle };
};
