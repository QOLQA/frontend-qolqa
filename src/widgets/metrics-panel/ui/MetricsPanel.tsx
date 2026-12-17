"use client";

import { useState } from "react";
import { useMetricsSummary } from "@fsd/features/schema-metrics-calculation";
import type { MetricGuideTopic } from "../lib/metric-guide-topics";
import { MetricGuideDialog } from "./MetricGuideDialog";
import { QueryStatsGraph } from "./QueryStatsGraph";
import { SquadStats } from "./SquadStats";
import { StatsLineTotal } from "./StatsLineTotal";

export function MetricsPanel() {
	const data = useMetricsSummary();
	const [isGuideOpen, setIsGuideOpen] = useState(false);
	const [guideTopic, setGuideTopic] = useState<MetricGuideTopic>("completude");

	const openGuide = (topic: MetricGuideTopic) => {
		setGuideTopic(topic);
		setIsGuideOpen(true);
	};

	return (
		<div className="flex flex-col h-full w-full items-center justify-between gap-6 overflow-auto custom-scrollbar">
			<div className="w-full" data-tour="metrics-queries">
				<QueryStatsGraph onInfo={() => openGuide("completude")} />
			</div>
			<div
				className="flex items-center justify-between w-full h-full pb-9 gap-2"
				data-tour="metrics-scores"
			>
				<SquadStats data={data} onInfo={openGuide} />
				<StatsLineTotal data={data} onInfo={() => openGuide("total")} />
			</div>
			<MetricGuideDialog
				open={isGuideOpen}
				onOpenChange={setIsGuideOpen}
				topic={guideTopic}
			/>
		</div>
	);
}
