"use client";

import { useHandledQueriesPercentage } from "@fsd/features/schema-metrics-calculation";
import {
	PolarGrid,
	RadialBar,
	RadialBarChart,
	ResponsiveContainer,
} from "recharts";
import { MetricInfoButton } from "./MetricInfoButton";

const METRIC_NAME = "Completude";

export function QueryStatsGraph({ onInfo }: { onInfo: () => void }) {
	const handledPercentage = useHandledQueriesPercentage();
	const porcentageAngle = (handledPercentage * 360) / 100;
	const chartData = [
		{
			porcentage: handledPercentage,
			fill: "var(--metric-gauge-arc)",
		},
	];

	return (
		<div className="relative">
			<ResponsiveContainer
				width="100%"
				height="100%"
				className="aspect-square max-h-[250px]"
			>
				<RadialBarChart
					data={chartData}
					startAngle={0}
					endAngle={porcentageAngle}
					innerRadius={77}
					outerRadius={98}
				>
					<defs>
						<filter id="metric-gauge-glow">
							<feGaussianBlur stdDeviation="4" result="coloredBlur" />
							<feMerge>
								<feMergeNode in="coloredBlur" />
								<feMergeNode in="SourceGraphic" />
							</feMerge>
						</filter>
					</defs>
					<PolarGrid
						gridType="circle"
						radialLines={false}
						stroke="none"
						className="metric-gauge-glow first:fill-[var(--metric-gauge-track)] last:fill-[var(--metric-gauge-center)]"
						polarRadius={[80, 73]}
					/>
					<RadialBar
						dataKey="porcentage"
						cornerRadius={10}
						className="metric-gauge-glow"
					/>
				</RadialBarChart>
			</ResponsiveContainer>
			<div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-[var(--metric-gauge-label)]">
				<span className="text-4xl font-bold">{handledPercentage}%</span>
				<span className="pointer-events-auto mt-1 inline-flex items-center gap-1 text-p">
					<span>{METRIC_NAME}</span>
					<MetricInfoButton metricName={METRIC_NAME} onClick={onInfo} />
				</span>
			</div>
		</div>
	);
}
