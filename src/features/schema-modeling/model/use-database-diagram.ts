import { useCallback, useMemo, useState } from "react";
import type { Connection, Node, EdgeChange, NodeChange } from "@xyflow/react";
import type { TableData } from "@fsd/entities/solution";
import { useShallow } from "zustand/shallow";
import { useSolutionStore, solutionSelector } from "@fsd/entities/solution";
import { useDiagramConnectionUiStore } from "@fsd/entities/solution";
import {
	findFreeNodePosition,
	getNextAvailableSubmodelIndex,
} from "@fsd/entities/table/lib";
import { generateRandomId } from "@fsd/shared/lib/ids";
import { useTranslation } from "@fsd/shared/i18n/use-translation";
import { toast } from "sonner";
import { MarkerType } from "@xyflow/react";
import { useTableConnect } from "./use-table-connect";
import { getStoreNodes } from "./store-nodes";

/** Keeps a single new collection from filling the whole canvas. */
const fitViewOptions = { maxZoom: 1, padding: 0.4 };

const connectionLineStyle = {
	stroke: "#4E4E4E",
	strokeWidth: 2,
	strokeDasharray: "8, 4",
};

export const useDatabaseDiagram = () => {
	const { t } = useTranslation();
	const {
		nodes,
		edges,
		addNode,
		addEdge,
		setEdges,
		onNodesChange,
		onEdgesChange,
	} = useSolutionStore<ReturnType<typeof solutionSelector>>(
		useShallow(solutionSelector),
	);
	const editNodes = useSolutionStore((state) => state.editNodes);

	const isChangingVersion = useSolutionStore(
		(state) => state.isChangingVersion,
	);

	const [isAddCollectionModalOpen, setIsAddCollectionModalOpen] =
		useState(false);
	const setIsConnecting = useDiagramConnectionUiStore(
		(state) => state.setIsConnecting,
	);

	const connectionConfig = useMemo(
		() => ({
			getNodes: getStoreNodes,
			edges,
			editNodes,
			addEdge,
			setEdges,
			onError: () => toast.error(t("databaseDiagram.relationshipExists")),
		}),
		[edges, editNodes, addEdge, setEdges, t],
	);

	const { handleConnect, handleDisconnect, handleNodeRemove } =
		useTableConnect(connectionConfig);

	const handleAddCollection = useCallback(
		(name: string) => {
			const newIdNode = generateRandomId();

			const newSubmodelIndex = getNextAvailableSubmodelIndex(nodes);

			const newNode: Node<TableData> = {
				id: newIdNode,
				position: findFreeNodePosition(nodes),
				data: {
					id: newIdNode,
					label: name,
					columns: [
						{
							id: `${newIdNode}-${generateRandomId()}`,
							name: `${name}_id`,
							type: "PRIMARY_KEY",
						},
					],
					submodelIndex: newSubmodelIndex,
				},
				type: "table",
			};

			addNode(newNode);
		},
		[addNode, nodes],
	);

	const openAddCollectionModal = useCallback(() => {
		setIsAddCollectionModalOpen(true);
	}, []);

	const closeAddCollectionModal = useCallback(() => {
		setIsAddCollectionModalOpen(false);
	}, []);

	const handleEdgesChange = useCallback(
		(changes: EdgeChange[]) => {
			changes.forEach((change) => {
				if (change.type === "remove") {
					handleDisconnect(change.id);
				}
			});

			onEdgesChange(changes);
		},
		[onEdgesChange, handleDisconnect],
	);

	const handleNodesChange = useCallback(
		(changes: NodeChange<Node<TableData>>[]) => {
			changes.forEach((change) => {
				if (change.type === "remove") {
					handleNodeRemove(change.id);
				}
			});
			onNodesChange(changes);
		},
		[onNodesChange, handleNodeRemove],
	);

	const handleConnectStart = useCallback(() => {
		setIsConnecting(true);
	}, [setIsConnecting]);

	const handleConnectEnd = useCallback(() => {
		setIsConnecting(false);
	}, [setIsConnecting]);

	const handleConnectWithState = useCallback(
		(connection: Connection) => {
			handleConnect(connection);
			setIsConnecting(false);
		},
		[handleConnect, setIsConnecting],
	);

	const reactFlowProps = useMemo(
		() => ({
			nodes,
			edges,
			onEdgesChange: handleEdgesChange,
			onNodesChange: handleNodesChange,
			onConnect: handleConnectWithState,
			onConnectStart: handleConnectStart,
			onConnectEnd: handleConnectEnd,
			connectionLineStyle,
			defaultEdgeOptions: {
				type: "floating" as const,
				style: connectionLineStyle,
				markerEnd: {
					type: MarkerType.ArrowClosed,
					width: 20,
					height: 20,
					color: "#4e4e42",
				},
			},
			fitView: true,
			fitViewOptions,
		}),
		[
			nodes,
			edges,
			handleEdgesChange,
			handleNodesChange,
			handleConnectWithState,
			handleConnectStart,
			handleConnectEnd,
		],
	);

	return {
		t,
		isChangingVersion,
		isAddCollectionModalOpen,
		setAddCollectionModalOpen: setIsAddCollectionModalOpen,
		openAddCollectionModal,
		handleAddCollection,
		reactFlowProps,
	};
};
