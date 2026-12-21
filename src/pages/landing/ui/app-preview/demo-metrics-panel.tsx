"use client";

import {
	Label,
	PolarGrid,
	PolarRadiusAxis,
	RadialBar,
	RadialBarChart,
	ResponsiveContainer,
} from "recharts";
import type { CSSProperties } from "react";
import { cn } from "@fsd/shared/lib/classnames";
import {
	getMetricsTotal,
	toStats,
	type DemoMetricValues,
} from "../../config/demo-metrics";
import { DemoSidebarPanel } from "./demo-sidebar-panel";

const GAUGE_INNER_RADIUS = 77;
const GAUGE_OUTER_RADIUS = 98;
const GAUGE_GRID_RADII = [80, 73];

/** Colors of each stat card, as `useMetricsSummary` assigns them */
const STAT_CARD_CLASS: Record<string, string> = {
	"Access Pattern":
		"bg-(--metric-access-surface) text-(--metric-access-foreground)",
	"Recovery Cost":
		"bg-(--metric-recovery-surface) text-(--metric-recovery-foreground)",
	Redundancy:
		"bg-(--metric-redundancy-surface) text-(--metric-redundancy-foreground)",
};

const display = (value: number) => Number.parseFloat(value.toFixed(2));

/** QueryStatsGraph of widgets/metrics-panel, fed with a value instead of the store */
function DemoCompletudeGauge({ percentage }: { percentage: number }) {
	const value = display(percentage);

	return (
		<ResponsiveContainer
			width="100%"
			height="100%"
			className="aspect-square max-h-[15.625rem]"
		>
			<RadialBarChart
				data={[{ percentage: value, fill: "var(--metric-gauge-arc)" }]}
				startAngle={0}
				endAngle={(value * 360) / 100}
				innerRadius={GAUGE_INNER_RADIUS}
				outerRadius={GAUGE_OUTER_RADIUS}
			>
				<PolarGrid
					gridType="circle"
					radialLines={false}
					stroke="none"
					className="metric-gauge-glow first:fill-[var(--metric-gauge-track)] last:fill-[var(--metric-gauge-center)]"
					polarRadius={GAUGE_GRID_RADII}
				/>
				<RadialBar
					dataKey="percentage"
					cornerRadius={10}
					className="metric-gauge-glow"
					isAnimationActive={false}
				/>
				<PolarRadiusAxis tick={false} tickLine={false} axisLine={false}>
					<Label
						content={({ viewBox }) => {
							if (!viewBox || !("cx" in viewBox) || !("cy" in viewBox)) {
								return null;
							}
							const cy = viewBox.cy ?? 0;
							return (
								<text
									x={viewBox.cx}
									y={cy}
									textAnchor="middle"
									dominantBaseline="middle"
								>
									<tspan
										x={viewBox.cx}
										y={cy - 2}
										className="fill-[var(--metric-gauge-label)] text-4xl font-bold"
									>
										{value}%
									</tspan>
									<tspan
										x={viewBox.cx}
										y={cy + 32}
										className="fill-[var(--metric-gauge-label)] text-p"
									>
										Completude
									</tspan>
								</text>
							);
						}}
					/>
				</PolarRadiusAxis>
			</RadialBarChart>
		</ResponsiveContainer>
	);
}

/**
 * The metrics panel of the app (widgets/metrics-panel: gauge, SquadStats,
 * StatsLineTotal) with the given values.
 */
export function DemoMetricsPanel({ values }: { values: DemoMetricValues }) {
	const stats = toStats(values);
	const total = getMetricsTotal(values);

	return (
		<DemoSidebarPanel title="Metrics" action="Compare schemas">
			<div className="flex size-full flex-col items-center justify-between gap-6">
				<div className="w-full">
					<DemoCompletudeGauge percentage={values.completude} />
				</div>
				<div className="flex size-full items-center justify-between gap-2 pb-9">
					<div className="flex size-full flex-col items-center gap-3">
						{stats.map((stat) => (
							<div
								key={stat.name}
								data-metric={stat.name}
								className={cn(
									"flex h-full w-[9.875rem] flex-col items-center justify-center rounded-2xl border border-border px-5 py-4 dark:border-transparent",
									STAT_CARD_CLASS[stat.name],
								)}
							>
								<span className="text-h2 font-bold">{display(stat.value)}</span>
								<span className="text-center text-h5">{stat.name}</span>
							</div>
						))}
					</div>
					<div className="flex size-full items-center justify-between pr-5">
						<div className="flex size-full flex-col items-center justify-center">
							{stats.map((stat) => (
								<div
									key={stat.name}
									className="metric-bar-segment w-2 rounded-2xl bg-(--segment-color)"
									style={
										{
											"--segment-color": stat.color,
											height: `${total > 0 ? (stat.value / total) * 100 : 0}%`,
										} as CSSProperties
									}
								/>
							))}
						</div>
						<div className="flex flex-col items-center justify-center">
							<span className="text-h2 font-bold">{display(total)}</span>
							<span className="text-h5">total</span>
						</div>
					</div>
				</div>
			</div>
		</DemoSidebarPanel>
	);
}
