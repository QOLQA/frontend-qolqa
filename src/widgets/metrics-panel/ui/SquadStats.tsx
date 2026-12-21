"use client";

import type { StatId, StatType } from "@fsd/entities/solution";
import { MetricInfoButton } from "./MetricInfoButton";

type SquadStatsProps = {
	data: StatType[];
	onInfo: (id: StatId) => void;
};

export function SquadStats({ data, onInfo }: SquadStatsProps) {
	return (
		<div className="flex flex-col items-center gap-3 w-full h-full ">
			{data.map((stat) => (
				<div
					key={stat.id}
					className="flex flex-col items-center justify-center w-[158px] h-[100%] rounded-2xl py-4 px-2 border border-border dark:border-transparent"
					style={{
						backgroundColor: stat.surface,
						color: stat.foreground,
					}}
				>
					<span className="text-h2 font-bold">{stat.value}</span>
					<span className="inline-flex items-center gap-1 whitespace-nowrap text-center text-h5">
						<span>{stat.name}</span>
						<MetricInfoButton metricName={stat.name} onClick={() => onInfo(stat.id)} />
					</span>
				</div>
			))}
		</div>
	);
}
