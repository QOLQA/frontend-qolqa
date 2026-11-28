import type { Edge, Node } from "@xyflow/react";
import type {
	Query,
	TableData,
	VersionFrontend,
} from "@fsd/entities/solution/model/solution-model";
import {
	calculateHandledQueriesPercentage,
	calculateMetricsSummary,
} from "@fsd/entities/solution/lib/metrics";
import type { CompletudeChartRow, MetricChartRow } from "../model/types";

export type AnalysisChartRows = {
	metricsChartData: MetricChartRow[];
	completudeChartData: CompletudeChartRow[];
};

type SubmodelGraph = {
	submodelIndex: number;
	nodes: Node<TableData>[];
	edges: Edge[];
};

type VersionGraph = {
	schema_name: string;
	nodes: Node<TableData>[];
	edges: Edge[];
	submodelsData: SubmodelGraph[];
};

/**
 * Groups every saved version into its whole graph and the graph of each
 * submodel (`data.submodelIndex`). Edges only belong to a submodel when both of
 * their ends are nodes of that same submodel.
 */
function buildVersionGraphs(versions: VersionFrontend[]): VersionGraph[] {
	return versions.map((version) => {
		const submodelsDataMap = new Map<number, SubmodelGraph>();

		version.nodes.forEach((node) => {
			const idx = node.data?.submodelIndex as number | undefined;
			if (idx !== undefined && idx !== null) {
				if (!submodelsDataMap.has(idx)) {
					submodelsDataMap.set(idx, { submodelIndex: idx, nodes: [], edges: [] });
				}
				submodelsDataMap.get(idx)!.nodes.push(node);
			}
		});

		version.edges.forEach((edge) => {
			const sourceNode = version.nodes.find((n) => n.id === edge.source);
			const targetNode = version.nodes.find((n) => n.id === edge.target);

			if (sourceNode && targetNode) {
				const sIdx = sourceNode.data?.submodelIndex as number | undefined;
				const tIdx = targetNode.data?.submodelIndex as number | undefined;
				if (sIdx !== undefined && sIdx === tIdx) {
					submodelsDataMap.get(sIdx)?.edges.push(edge);
				}
			}
		});

		return {
			schema_name: version.description,
			nodes: version.nodes,
			edges: version.edges,
			submodelsData: Array.from(submodelsDataMap.values()).sort(
				(a, b) => a.submodelIndex - b.submodelIndex,
			),
		};
	});
}

/**
 * Builds the rows the analysis dashboard renders for the saved versions of a
 * solution: the three schema metrics per version and per submodel, and the
 * completude of the solution queries on those same graphs.
 *
 * Pure and server-importable on purpose (no `"use client"`, no hooks, no store
 * access): the analysis page loader runs it, and the dashboard hook only
 * filters the rows it receives (T5 in
 * odd/tasks/optimize-metrics-calculation.md).
 */
export function buildAnalysisChartRows(
	versions: VersionFrontend[],
	queries: Query[],
): AnalysisChartRows {
	const versionData = buildVersionGraphs(versions);

	const metricsChartData: MetricChartRow[] = versionData.map((version) => {
		const versionMetrics = calculateMetricsSummary(version.nodes, version.edges);

		return {
			schema: version.schema_name,
			redundancy: versionMetrics.redundancy,
			recovery_cost: versionMetrics.recoveryCost,
			access_pattern: versionMetrics.accessPattern,
			submodels:
				version.submodelsData.length > 0
					? version.submodelsData.map((sm) => {
							const submodelMetrics = calculateMetricsSummary(sm.nodes, sm.edges);

							return {
								schema: `e${sm.submodelIndex + 1}`,
								submodelIndex: sm.submodelIndex,
								redundancy: submodelMetrics.redundancy,
								recovery_cost: submodelMetrics.recoveryCost,
								access_pattern: submodelMetrics.accessPattern,
							};
						})
					: undefined,
		};
	});

	const completudeChartData: CompletudeChartRow[] = versionData.map((version) => ({
		schema: version.schema_name,
		completude: calculateHandledQueriesPercentage(
			queries,
			version.nodes,
			version.edges,
		),
		submodels:
			version.submodelsData.length > 0
				? version.submodelsData.map((sm) => ({
						schema: `e${sm.submodelIndex + 1}`,
						submodelIndex: sm.submodelIndex,
						completude: calculateHandledQueriesPercentage(
							queries,
							sm.nodes,
							sm.edges,
						),
					}))
				: undefined,
	}));

	return { metricsChartData, completudeChartData };
}
