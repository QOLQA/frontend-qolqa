"use client";

import type { StatType } from "@fsd/entities/solution";
import { LineStats } from "./LineStats";
import { MetricInfoButton } from "./MetricInfoButton";

type StatsLineTotalProps = {
	data: StatType[];
	onInfo: () => void;
};

export function StatsLineTotal({ data, onInfo }: StatsLineTotalProps) {
	const totalValue = data.reduce((sum, stat) => sum + stat.value, 0);

	return (
		<div className="flex items-center justify-between w-full h-full pr-5">
			<LineStats data={data} />

			<div className="flex flex-col items-center justify-center">
				<span className="text-h2 font-bold">
					{parseFloat(totalValue.toFixed(2))}
				</span>
				<span className="inline-flex items-center gap-1 text-h5">
					<span>total</span>
					<MetricInfoButton metricName="total" onClick={onInfo} />
				</span>
			</div>
		</div>
	);
}
