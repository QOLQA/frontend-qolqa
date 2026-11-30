"use client";

import { useShallow } from "zustand/react/shallow";

import { useSolutionStore } from "@fsd/entities/solution";
import { getStoreNodes } from "./store-nodes";
import { useTableConnect } from "./use-table-connect";
import type { TableData } from "@fsd/entities/solution";
import { useAttributeModal } from "./use-attribute-modal";
import { useDocumentModal } from "./use-document-modal";
import { useAddAttribute } from "./use-add-attribute";
import { useEditAttribute } from "./use-edit-attribute";
import { useDeleteAttribute } from "./use-delete-attribute";
import { useAddNestedTable } from "./use-add-nested-table";
import { useDeleteTable } from "./use-delete-table";
import { useEditTable } from "./use-edit-table";
import { useUpdateCardinality } from "./use-update-cardinality";
import { useToggleFkArray } from "./use-toggle-fk-array";

interface UseTableNodeContentProps {
	id: string;
	data: TableData;
}

/**
 * Actions and modal state of one TableNode.
 *
 * Deliberately does not subscribe to `nodes`: every drag frame replaces that
 * array, and subscribing would re-render every table while one of them moves.
 * The operations read the nodes at call time through `getStoreNodes` (S5).
 * `edges` stays a subscription because edges only change on edge operations
 * (`onEdgesChange`), never on a node drag or select.
 */
export const useTableNodeContent = ({ id, data }: UseTableNodeContentProps) => {
	const { editNode, editNodes, edges, setEdges, removeNode } = useSolutionStore(
		useShallow((state) => ({
			editNode: state.editNode,
			editNodes: state.editNodes,
			edges: state.edges,
			setEdges: state.setEdges,
			removeNode: state.removeNode,
		})),
	);
	const attributeModal = useAttributeModal();
	const documentModal = useDocumentModal();

	const { handleNodeRemove } = useTableConnect({
		getNodes: getStoreNodes,
		edges,
		editNodes,
		setEdges,
	});

	const handleAddAtribute = useAddAttribute({
		nodeId: id,
		targetTableId: attributeModal.attributeTargetTableId,
		getNodes: getStoreNodes,
		editNode,
	});
	const handleAddNestedTable = useAddNestedTable({
		nodeId: id,
		submodelIndex: data.submodelIndex,
		targetTableId: documentModal.documentTargetTableId,
		getNodes: getStoreNodes,
		editNode,
	});
	const handleEditAtribute = useEditAttribute({
		nodeId: id,
		getNodes: getStoreNodes,
		openUpdateAttributesModal: attributeModal.openUpdateAttributesModal,
	});
	const handleDeleteAttribute = useDeleteAttribute({
		getNodes: getStoreNodes,
		editNode,
	});
	const handleCardinalityChange = useUpdateCardinality({
		getNodes: getStoreNodes,
		editNode,
	});
	const { handleToggle: handleToggleFkArray } = useToggleFkArray({
		nodeId: id,
		getNodes: getStoreNodes,
		editNode,
	});
	const handleEditTable = useEditTable({
		nodeId: id,
		getNodes: getStoreNodes,
		openUpdateAttributesModal: attributeModal.openUpdateAttributesModal,
	});
	const { handleDeleteTable } = useDeleteTable({
		getNodes: getStoreNodes,
		editNode,
		removeNode,
		handleNodeRemove,
	});

	return {
		isDocumentModalOpen: documentModal.isDocumentModalOpen,
		isAtributesModalOpen: attributeModal.isAtributesModalOpen,
		typeAtributesModal: attributeModal.typeAtributesModal,
		atributesToUpdate: attributeModal.atributesToUpdate,
		handleAddAtribute,
		handleAddNestedTable,
		handleEditAtribute,
		handleDeleteAttribute,
		handleCardinalityChange,
		handleEditTable,
		handleAddAttributes: attributeModal.openCreateAttributesModal,
		handleAddDocuments: documentModal.openDocumentModal,
		handleDeleteTableClick: handleDeleteTable,
		handleCloseDocumentModal: documentModal.closeDocumentModal,
		handleCloseAtributesModal: attributeModal.closeAttributesModal,
		handleToggleFkArray,
	};
};
