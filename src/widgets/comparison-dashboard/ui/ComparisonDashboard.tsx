"use client";

import {
	useComparisonChartData,
	type ComparisonChartRows,
} from "@fsd/features/version-comparison";
import { useTranslation } from "@fsd/shared/i18n/use-translation";
import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import { ComparativeTable } from "./ComparativeTable";
import { ModelIntrinsicMetrics } from "./ModelIntrinsicMetrics";
import { WorkloadDrivenMetric } from "./WorkloadDrivenMetric";

/**
 * Placeholder of the completude chart when the loader could not read the
 * queries (T9, S8): the metrics keep being rendered and the page says the
 * completude is unavailable instead of showing a made-up 0%.
 */
function CompletudeUnavailableNotice() {
	const { t } = useTranslation();

	return (
		<div
			role="status"
			className="min-h-[100px] w-[45%] flex flex-col justify-center gap-2 rounded-2xl border border-gray bg-cuartenary-gray/40 p-6"
		>
			<p className="text-[20px] font-bold text-secondary-white">Completude</p>
			<p className="text-[16px] text-gray">
				{t("comparison.completudeUnavailable")}
			</p>
		</div>
	);
}

export function ComparisonDashboard({
	metricsChartData: serverMetricsChartData,
	completudeChartData: serverCompletudeChartData,
}: ComparisonChartRows) {
	const router = useRouter();
	const {
		metricsChartData,
		completudeChartData,
		filteredMetricsData,
		filteredCompletudeData,
		setSelectedSchemas,
	} = useComparisonChartData({
		metricsChartData: serverMetricsChartData,
		completudeChartData: serverCompletudeChartData,
	});

	return (
		<section className="flex flex-col h-full w-full items-center justify-center gap-10 bg-terciary-gray border border-gray dark:border-transparent rounded-xl p-4">
			<div className="flex flex-col w-full h-auto overflow-y-auto justify-start items-center gap-12 custom-scrollbar ">
				<div className="flex flex-col w-full justify-start items-start gap-4 p-4">
					<div className="flex flex-row items-center gap-6">
						<ArrowLeft
							className="text-white cursor-pointer hover:text-secondary-white transition-all duration-300"
							onClick={() => router.back()}
						/>
						<h1 className="text-h3 font-normal">Estadísticas</h1>
					</div>
					<div className="w-full h-[2px] bg-gray" />
				</div>

				<div
					className="flex flex-row w-[70%] justify-between"
					data-tour="comparison-charts"
				>
					<ModelIntrinsicMetrics metricsChartData={filteredMetricsData} />
					{filteredCompletudeData === null ? (
						<CompletudeUnavailableNotice />
					) : (
						<WorkloadDrivenMetric completudeChartData={filteredCompletudeData} />
					)}
				</div>

				<div className="w-[70%]" data-tour="comparison-table">
					<ComparativeTable
						metricsChartData={metricsChartData}
						completudeChartData={completudeChartData}
						onSelectionChange={setSelectedSchemas}
					/>
				</div>
			</div>
		</section>
	);
}
