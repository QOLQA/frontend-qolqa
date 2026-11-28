"use client";

import { useDiagramSessionHydration } from "@fsd/features/schema-modeling";
import { AnalysisDashboard } from "@fsd/widgets/analysis-dashboard";
import { AnalysisHeader } from "@fsd/widgets/analysis-header";
import type {
	CompletudeChartRow,
	MetricChartRow,
} from "@fsd/features/version-comparison";
import type { VersionFrontend } from "@fsd/entities/solution";

interface AnalysisPageProps {
	loaderData: {
		name: string;
		solutionId: string;
		versions: VersionFrontend[];
		last_version_saved: string;
		metricsChartData: MetricChartRow[];
		/** `null` when the queries could not be read (T9, S8). */
		completudeChartData: CompletudeChartRow[] | null;
	};
}

export function AnalysisPage({ loaderData }: AnalysisPageProps) {
	useDiagramSessionHydration({
		solutionId: loaderData.solutionId,
		versions: loaderData.versions,
		last_version_saved: loaderData.last_version_saved,
	});

	return (
		<div className="flex flex-col h-screen w-screen z-50 overflow-hidden">
			<AnalysisHeader title={loaderData.name} />
			<div className="h-full w-full overflow-hidden bg-secondary-gray px-3 pb-3 ">
				<AnalysisDashboard
					metricsChartData={loaderData.metricsChartData}
					completudeChartData={loaderData.completudeChartData}
				/>
			</div>
		</div>
	);
}
