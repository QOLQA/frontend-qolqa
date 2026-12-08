"use client";

import { useState } from "react";
import type { ComparisonChartRows } from "../lib/build-comparison-chart-rows";
import type { CompletudeChartRow, MetricChartRow } from "./types";

/**
 * Dashboard view state over the chart rows the comparison page loader already
 * computed on the server (see `buildComparisonChartRows`).
 *
 * The rows are an input, not a store derivation: the comparison page exposes no
 * way to edit versions or queries (only the chart selection below), so the
 * dashboard never has to recompute them on mount, and the metrics of the saved
 * versions stop being client work (T5, S4).
 */
export function useComparisonChartData(rows: ComparisonChartRows) {
	const [selectedSchemas, setSelectedSchemas] = useState<string[]>([]);
	const { metricsChartData, completudeChartData } = rows;

	const filteredMetricsData: MetricChartRow[] =
		selectedSchemas.length === 0
			? metricsChartData
			: metricsChartData.filter((metric) =>
					selectedSchemas.includes(metric.schema),
				);

	// `null` means the loader could not read the queries: the completude is
	// unavailable, not 0% (T9, S8).
	const filteredCompletudeData: CompletudeChartRow[] | null =
		completudeChartData === null
			? null
			: selectedSchemas.length === 0
				? completudeChartData
				: completudeChartData.filter((row) =>
						selectedSchemas.includes(row.schema),
					);

	return {
		metricsChartData,
		completudeChartData,
		filteredMetricsData,
		filteredCompletudeData,
		setSelectedSchemas,
	};
}
