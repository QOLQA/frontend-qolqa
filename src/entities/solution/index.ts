/**
 * Domain note: "project" in the UI is the "solution" entity in backend/domain.
 */
export type { SolutionListItem, SolutionPreview } from "./model/solution";
export { SolutionCard } from "./ui/solution-card";
export { SolutionImage } from "./ui/solution-image";
export { SolutionThumbnail } from "./ui/solution-thumbnail";
export { CARDINALITY_OPTIONS } from "./model/solution-model";
export type {
	CardinalityType,
	Column,
	TableData,
	Query,
	NodeBackend,
	NestedNode,
	EdgeBackend,
	Submodel,
	VersionBackend,
	SolutionModel,
	VersionFrontend,
	EdgeData,
	AttributeNodeProps,
	TableNodeProps,
	StatType,
	StatId,
} from "./model/solution-model";
export {
	useSolutionStore,
	type SolutionStore,
} from "./model/state/solutionStore";
export { solutionSelector } from "./model/state/selectors";
export { useDiagramConnectionUiStore } from "./model/state/diagram-connection-ui-store";
