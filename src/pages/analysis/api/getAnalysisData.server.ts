import { transformSolutionModel } from "@fsd/entities/solution/lib/conversions";
import { redirect } from "next/navigation";
import { getSolutionRequest } from "@fsd/entities/solution/api";
import { getSolutionQueriesRequest } from "@fsd/entities/query/api/queries.server";
import { buildAnalysisChartRows } from "@fsd/features/version-comparison/lib/build-analysis-chart-rows";
import { isRedirectError } from "next/dist/client/components/redirect-error";

/**
 * Analysis page loader. Besides the solution data, it returns the metrics and
 * completude rows of the saved versions, computed here on the server instead of
 * on mount in the dashboard (T5, S4). Real-time metrics of the modeling canvas
 * stay client-side.
 */
export async function getAnalysisData(solutionId: string) {
	try {
		const [data, queries] = await Promise.all([
			getSolutionRequest(solutionId),
			getSolutionQueriesRequest(solutionId),
		]);
		const solution = transformSolutionModel(data);
		return {
			...solution,
			...buildAnalysisChartRows(solution.versions, queries),
		};
	} catch (error) {
		// Re-lanzar errores de redirect inmediatamente para que Next.js los maneje
		if (isRedirectError(error)) {
			throw error;
		}
		
		if (error instanceof Error) {
			if (error.message === "UNAUTHORIZED") {
				redirect("/login");
			}
			if (error.message === "FORBIDDEN") {
				redirect("/projects");
			}
		}
		throw error;
	}
}
