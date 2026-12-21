import type { StatId } from "@fsd/entities/solution";

/** A metric explained by its ⓘ: the three scored ones plus the ring and the total. */
export type MetricGuideTopic = "completude" | StatId | "total";

type MetricGuideEntry = {
	direction: "higher" | "lower";
	/** Keys under `metricsGuide.<topic>.parts`, in reading order. */
	parts: readonly string[];
	/** Whether the explanation ends with an `outro` sentence. */
	hasOutro: boolean;
};

/** Shape of the explanation of each metric. */
export const METRIC_GUIDE: Record<MetricGuideTopic, MetricGuideEntry> = {
	completude: { direction: "higher", parts: ["line", "nested"], hasOutro: true },
	accessPattern: { direction: "lower", parts: ["nesting", "relations"], hasOutro: true },
	recoveryCost: {
		direction: "lower",
		parts: ["attributes", "structures", "accessPattern"],
		hasOutro: true,
	},
	redundancy: { direction: "lower", parts: [], hasOutro: false },
	total: { direction: "lower", parts: [], hasOutro: false },
};
