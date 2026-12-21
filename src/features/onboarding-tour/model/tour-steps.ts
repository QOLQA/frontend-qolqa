import { findNodeIdByLabel } from "./tour-snapshot";
import type { TourContext, TourSnapshot, TourStep, TourTrack } from "./types";

export const tourSelector = (anchor: string) => `[data-tour="${anchor}"]`;

const nodeSelector = (id: string | undefined) =>
	`.react-flow__node[data-id="${id ?? "__missing__"}"]`;

const firstNode = (ctx: TourContext) => nodeSelector(ctx.firstNodeId);
const secondNode = (ctx: TourContext) => nodeSelector(ctx.secondNodeId);
const firstNodeMenu = (ctx: TourContext) =>
	`${firstNode(ctx)} ${tourSelector("node-more-btn")}`;

const secondNodeMenu = (ctx: TourContext) =>
	`${secondNode(ctx)} ${tourSelector("node-more-btn")}`;

const isSecondNodeDeleted = (snapshot: TourSnapshot, ctx: TourContext) =>
	!findNodeIdByLabel(snapshot, ctx.secondNodeLabel) &&
	!snapshot.nodeIds.includes(ctx.secondNodeId ?? "");

const findNewNode = (snapshot: TourSnapshot, ctx: TourContext) => {
	const before = new Set(ctx.baseline?.nodeIds ?? []);
	return snapshot.nodeIds.find((id) => !before.has(id));
};

const grew = (now: number, before: number | undefined) => now > (before ?? 0);

export const TOUR_STEPS: TourStep[] = [
	{ id: "welcome", chapter: 0 },

	// 1 · First collection
	{
		id: "collectionOpen",
		chapter: 1,
		target: "new-collection-btn",
		placement: "left",
		panel: "Database",
		advanceOnClick: tourSelector("new-collection-btn"),
	},
	{
		id: "collectionFill",
		chapter: 1,
		target: "modal-add-collection",
		placement: "right",
		resetTo: "collectionOpen",
		hasHint: true,
		check: (snapshot, ctx) => {
			const id = findNewNode(snapshot, ctx);
			return id
				? { firstNodeId: id, firstNodeLabel: snapshot.labelsByNode[id] }
				: false;
		},
	},
	{
		id: "collectionCreated",
		chapter: 1,
		target: firstNode,
		placement: "right",
		requiresNode: "first",
		manual: true,
	},

	// 2 · Attributes
	{
		id: "attributesMenu",
		chapter: 2,
		target: firstNodeMenu,
		placement: "right",
		requiresNode: "first",
		advanceOnClick: firstNodeMenu,
	},
	{
		id: "attributesOption",
		chapter: 2,
		target: "menu-add-attributes",
		placement: "right",
		requiresNode: "first",
		resetTo: "attributesMenu",
		advanceOnClick: tourSelector("menu-add-attributes"),
	},
	{
		id: "attributesFill",
		chapter: 2,
		target: "modal-attributes",
		placement: "right",
		requiresNode: "first",
		resetTo: "attributesMenu",
		hasHint: true,
		check: (snapshot, ctx) => {
			const id = ctx.firstNodeId ?? "";
			return grew(
				snapshot.columnsByNode[id] ?? 0,
				ctx.baseline?.columnsByNode[id],
			);
		},
	},

	// 3 · Nested collection (embedded document)
	{
		id: "nestedMenu",
		chapter: 3,
		target: firstNodeMenu,
		placement: "right",
		requiresNode: "first",
		advanceOnClick: firstNodeMenu,
	},
	{
		id: "nestedOption",
		chapter: 3,
		target: "menu-add-documents",
		placement: "right",
		requiresNode: "first",
		resetTo: "nestedMenu",
		advanceOnClick: tourSelector("menu-add-documents"),
	},
	{
		id: "nestedFill",
		chapter: 3,
		target: "modal-document",
		placement: "right",
		requiresNode: "first",
		resetTo: "nestedMenu",
		hasHint: true,
		check: (snapshot, ctx) => {
			const id = ctx.firstNodeId ?? "";
			return grew(
				snapshot.nestedByNode[id] ?? 0,
				ctx.baseline?.nestedByNode[id],
			);
		},
	},
	{
		id: "nestedCardinality",
		chapter: 3,
		// Includes the options menu once opened, so the card is placed beside it.
		target: (ctx) =>
			`${firstNode(ctx)} ${tourSelector("nested-cardinality")}, ${tourSelector("nested-cardinality-menu")}`,
		highlightAll: true,
		placement: "right",
		requiresNode: "first",
		manual: true,
	},

	// 4 · Another collection
	{
		id: "secondOpen",
		chapter: 4,
		target: "new-collection-btn",
		placement: "left",
		panel: "Database",
		advanceOnClick: tourSelector("new-collection-btn"),
	},
	{
		id: "secondFill",
		chapter: 4,
		target: "modal-add-collection",
		placement: "right",
		resetTo: "secondOpen",
		hasHint: true,
		check: (snapshot, ctx) => {
			const id = findNewNode(snapshot, ctx);
			return id
				? { secondNodeId: id, secondNodeLabel: snapshot.labelsByNode[id] }
				: false;
		},
	},
	{
		id: "connect",
		chapter: 4,
		target: (ctx) => `${firstNode(ctx)}, ${secondNode(ctx)}`,
		highlightAll: true,
		placement: "bottom",
		requiresNode: "second",
		optional: true,
		check: (snapshot, ctx) =>
			grew(snapshot.edgeCount, ctx.baseline?.edgeCount),
	},

	// 5 · Query
	{
		id: "queriesOpen",
		chapter: 5,
		target: "sidebar-queries",
		placement: "right",
		advanceOnClick: tourSelector("sidebar-queries"),
	},
	{
		id: "queryAdd",
		chapter: 5,
		target: "add-query-btn",
		placement: "right",
		panel: "Queries",
		advanceOnClick: tourSelector("add-query-btn"),
	},
	{
		id: "queryText",
		chapter: 5,
		target: "modal-new-query",
		placement: "right",
		resetTo: "queryAdd",
		hasHint: true,
		advanceWhenVisible: tourSelector("modal-select-docs"),
	},
	{
		id: "queryDocs",
		chapter: 5,
		target: "modal-select-docs",
		placement: "right",
		resetTo: "queryAdd",
		check: (snapshot, ctx) =>
			grew(snapshot.queryCount, ctx.baseline?.queryCount),
	},

	// 6 · Metrics
	{
		id: "metricsOpen",
		chapter: 6,
		target: "sidebar-metrics",
		placement: "right",
		advanceOnClick: tourSelector("sidebar-metrics"),
	},
	{
		id: "metricsQueries",
		chapter: 6,
		target: "metrics-queries",
		placement: "right",
		panel: "Metrics",
		manual: true,
	},
	{
		id: "metricsScores",
		chapter: 6,
		// The wrapper stretches to the panel height; highlight only its charts.
		target: `${tourSelector("metrics-scores")} > *`,
		highlightAll: true,
		placement: "right",
		panel: "Metrics",
		manual: true,
	},

	// 7 · Version
	{
		id: "versionDuplicate",
		chapter: 7,
		target: "version-duplicate",
		placement: "bottom",
		check: (snapshot, ctx) =>
			grew(snapshot.versionCount, ctx.baseline?.versionCount) ||
			(Boolean(ctx.baseline?.selectedVersionId) &&
				snapshot.selectedVersionId !== ctx.baseline?.selectedVersionId),
	},
	{
		id: "versionRenameOpen",
		chapter: 7,
		target: "version-dropdown",
		placement: "right",
		advanceOnClick: tourSelector("version-dropdown"),
	},
	{
		id: "versionRenameEdit",
		chapter: 7,
		target: "version-rename-btn",
		placement: "right",
		resetTo: "versionRenameOpen",
		advanceOnClick: tourSelector("version-rename-btn"),
	},
	{
		id: "versionRenameFill",
		chapter: 7,
		target: "version-rename-input",
		placement: "right",
		resetTo: "versionRenameOpen",
		hasHint: true,
		check: (snapshot, ctx) =>
			snapshot.selectedVersionName !== ctx.baseline?.selectedVersionName,
	},

	// 8 · Experiment in the copy: embed the second collection inside the first
	{
		id: "embedMenu",
		chapter: 8,
		target: firstNodeMenu,
		placement: "right",
		panel: "Database",
		requiresNode: "first",
		advanceOnClick: firstNodeMenu,
	},
	{
		id: "embedOption",
		chapter: 8,
		target: "menu-add-documents",
		placement: "right",
		requiresNode: "first",
		resetTo: "embedMenu",
		advanceOnClick: tourSelector("menu-add-documents"),
	},
	{
		id: "embedFill",
		chapter: 8,
		target: "modal-document",
		placement: "right",
		requiresNode: "first",
		resetTo: "embedMenu",
		hasHint: true,
		check: (snapshot, ctx) => {
			const id = ctx.firstNodeId ?? "";
			return grew(
				snapshot.nestedByNode[id] ?? 0,
				ctx.baseline?.nestedByNode[id],
			);
		},
	},
	{
		id: "embedDeleteMenu",
		chapter: 8,
		target: secondNodeMenu,
		placement: "left",
		advanceOnClick: secondNodeMenu,
		check: isSecondNodeDeleted,
	},
	{
		id: "embedDeleteOption",
		chapter: 8,
		target: "menu-delete",
		placement: "right",
		resetTo: "embedDeleteMenu",
		check: isSecondNodeDeleted,
	},
	{
		id: "embedSave",
		chapter: 8,
		target: "save-btn",
		placement: "bottom",
		check: (snapshot) => snapshot.isCanvasSaved,
	},

	// 9 · Comparison
	{
		id: "compareMetricsOpen",
		chapter: 9,
		target: "sidebar-metrics",
		placement: "right",
		advanceOnClick: tourSelector("sidebar-metrics"),
	},
	{
		id: "compareOpen",
		chapter: 9,
		target: "sidebar-title-action",
		placement: "bottom",
		panel: "Metrics",
		advanceOnClick: tourSelector("sidebar-title-action"),
	},
	{
		id: "comparisonCharts",
		chapter: 9,
		route: "comparison",
		target: "comparison-charts",
		placement: "bottom",
		manual: true,
	},
	{
		id: "comparisonTable",
		chapter: 9,
		route: "comparison",
		target: "comparison-table",
		placement: "top",
		manual: true,
		advanceOnClick: tourSelector("comparison-row-select"),
	},

	{ id: "finish", chapter: 10, route: "comparison" },
];

export const TOUR_CHAPTERS = [
	"collection",
	"attributes",
	"nested",
	"another",
	"query",
	"metrics",
	"version",
	"experiment",
	"compare",
] as const;

const selectedVersionChanged = (snapshot: TourSnapshot, ctx: TourContext) =>
	Boolean(ctx.baseline?.selectedVersionId) &&
	snapshot.selectedVersionId !== ctx.baseline?.selectedVersionId;

/** The answered-queries ring plus the cost tiles: the whole verdict of a version. */
const metricsPanel = `${tourSelector("metrics-queries")}, ${tourSelector("metrics-scores")} > *`;

/**
 * Short walkthrough of a project created from a template. The project already
 * has two contrasting versions and their queries, so the user mostly looks and
 * clicks what is highlighted; the only action is switching versions to watch
 * the scores change. Each sidebar panel is opened by the user, from its icon,
 * so they learn where it lives. Copy stays generic so it fits every template.
 */
export const EXAMPLE_TOUR_STEPS: TourStep[] = [
	{
		id: "exampleSchema",
		chapter: 1,
		target: ".react-flow__node",
		highlightAll: true,
		placement: "right",
		panel: "Database",
		manual: true,
	},
	{
		id: "exampleVersions",
		chapter: 2,
		target: "version-dropdown",
		placement: "bottom",
		manual: true,
	},
	{
		id: "exampleQueriesOpen",
		chapter: 3,
		target: "sidebar-queries",
		placement: "right",
		advanceOnClick: tourSelector("sidebar-queries"),
	},
	{
		id: "exampleQueries",
		chapter: 3,
		target: "queries-list",
		placement: "right",
		panel: "Queries",
		manual: true,
	},
	{
		id: "exampleMetricsOpen",
		chapter: 4,
		target: "sidebar-metrics",
		placement: "right",
		advanceOnClick: tourSelector("sidebar-metrics"),
	},
	{
		id: "exampleMetrics",
		chapter: 4,
		target: metricsPanel,
		highlightAll: true,
		placement: "right",
		panel: "Metrics",
		manual: true,
	},
	{
		id: "exampleSwitch",
		chapter: 5,
		// Includes the open version list, so the card is placed beside it.
		target: `${tourSelector("version-dropdown")}, ${tourSelector("version-dropdown-panel")}`,
		highlightAll: true,
		placement: "bottom",
		panel: "Metrics",
		check: selectedVersionChanged,
	},
	{
		id: "exampleSwitchResult",
		chapter: 5,
		target: metricsPanel,
		highlightAll: true,
		placement: "right",
		panel: "Metrics",
		manual: true,
	},
	{
		id: "exampleCompareOpen",
		chapter: 6,
		target: "sidebar-title-action",
		placement: "bottom",
		panel: "Metrics",
		advanceOnClick: tourSelector("sidebar-title-action"),
	},
	{
		id: "exampleComparison",
		chapter: 6,
		route: "comparison",
		target: "comparison-charts",
		placement: "bottom",
		manual: true,
	},
	{ id: "exampleFinish", chapter: 7, route: "comparison" },
];

export const EXAMPLE_TOUR_CHAPTERS = [
	"schema",
	"versions",
	"queries",
	"metrics",
	"tryIt",
	"compare",
] as const;

export type TourChapterKey =
	| (typeof TOUR_CHAPTERS)[number]
	| (typeof EXAMPLE_TOUR_CHAPTERS)[number];

export const getTourSteps = (track: TourTrack): TourStep[] =>
	track === "example" ? EXAMPLE_TOUR_STEPS : TOUR_STEPS;

export const getTourChapters = (track: TourTrack): readonly TourChapterKey[] =>
	track === "example" ? EXAMPLE_TOUR_CHAPTERS : TOUR_CHAPTERS;

/** First step with a Back button: the full track opens with a welcome card. */
export const firstNavigableIndex = (track: TourTrack) =>
	getTourSteps(track)[0]?.id === "welcome" ? 1 : 0;

/**
 * True once the user has really begun the tour: past the welcome card of the
 * full track (the example starts on its first step, so it always counts).
 */
export const hasTourProgress = (track: TourTrack, stepIndex: number) =>
	stepIndex >= firstNavigableIndex(track);

/** "Chapter n of total" for a step, clamped to the chapters of its track. */
export const chapterProgress = (track: TourTrack, step: TourStep) => {
	const total = getTourChapters(track).length;
	return { chapter: Math.min(Math.max(step.chapter, 1), total), total };
};

export const isFinishStep = (step: TourStep) =>
	step.id === "finish" || step.id === "exampleFinish";

export const resolveSelector = (
	value: string | ((ctx: TourContext) => string) | undefined,
	ctx: TourContext,
): string | null => {
	if (!value) return null;
	if (typeof value === "function") return value(ctx);
	return value.startsWith("[") || value.startsWith(".")
		? value
		: tourSelector(value);
};

export const findStepIndex = (id: string, track: TourTrack = "full") =>
	getTourSteps(track).findIndex((step) => step.id === id);

/** Step that (re)creates the node a step depends on. */
export const nodeCreationStep = (ref: "first" | "second") =>
	ref === "first" ? "collectionOpen" : "secondOpen";
