import type { StatType } from "@fsd/entities/solution";
import type { ComparisonChartRows } from "@fsd/features/version-comparison";

/** Metric values of one schema version, as the app's metrics panel shows them */
export interface DemoMetricValues {
	completude: number;
	accessPattern: number;
	recoveryCost: number;
	redundancy: number;
}

/**
 * Values the app computes for the two versions of the E-commerce template
 * (metrics panel and statistics screen, measured on the running app).
 */
export const ECOMMERCE_V1_METRICS: DemoMetricValues = {
	completude: 100,
	accessPattern: 1.8,
	recoveryCost: 16.08,
	redundancy: 0,
};

export const ECOMMERCE_V2_METRICS: DemoMetricValues = {
	completude: 33.33,
	accessPattern: 1.2,
	recoveryCost: 19.46,
	redundancy: 0,
};

export const EMPTY_METRICS: DemoMetricValues = {
	completude: 0,
	accessPattern: 0,
	recoveryCost: 0,
	redundancy: 0,
};

export const ECOMMERCE_V1_LABEL = "project v1.0";
export const ECOMMERCE_V2_LABEL = "project v2.0";

const roundMetric = (value: number) => Math.round(value * 100) / 100;

export function getMetricsTotal(values: DemoMetricValues): number {
	return roundMetric(
		values.accessPattern + values.recoveryCost + values.redundancy,
	);
}

/** Same shape and colors as `useMetricsSummary` in features/schema-metrics-calculation */
export function toStats(values: DemoMetricValues): StatType[] {
	return [
		{
			id: "accessPattern",
			name: "Access Pattern",
			value: roundMetric(values.accessPattern),
			color: "var(--metric-access)",
			surface: "var(--metric-access-surface)",
			foreground: "var(--metric-access-foreground)",
		},
		{
			id: "recoveryCost",
			name: "Recovery Cost",
			value: roundMetric(values.recoveryCost),
			color: "var(--metric-recovery)",
			surface: "var(--metric-recovery-surface)",
			foreground: "var(--metric-recovery-foreground)",
		},
		{
			id: "redundancy",
			name: "Redundancy",
			value: roundMetric(values.redundancy),
			color: "var(--metric-redundancy)",
			surface: "var(--metric-redundancy-surface)",
			foreground: "var(--metric-redundancy-foreground)",
		},
	];
}

/** Rows of the statistics screen for the two E-commerce versions */
export const ECOMMERCE_COMPARISON: ComparisonChartRows = {
	metricsChartData: [
		{
			schema: ECOMMERCE_V1_LABEL,
			access_pattern: ECOMMERCE_V1_METRICS.accessPattern,
			recovery_cost: ECOMMERCE_V1_METRICS.recoveryCost,
			redundancy: ECOMMERCE_V1_METRICS.redundancy,
		},
		{
			schema: ECOMMERCE_V2_LABEL,
			access_pattern: ECOMMERCE_V2_METRICS.accessPattern,
			recovery_cost: ECOMMERCE_V2_METRICS.recoveryCost,
			redundancy: ECOMMERCE_V2_METRICS.redundancy,
		},
	],
	completudeChartData: [
		{ schema: ECOMMERCE_V1_LABEL, completude: ECOMMERCE_V1_METRICS.completude },
		{ schema: ECOMMERCE_V2_LABEL, completude: ECOMMERCE_V2_METRICS.completude },
	],
};
