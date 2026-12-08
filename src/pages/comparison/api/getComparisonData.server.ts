import { transformSolutionModel } from "@fsd/entities/solution/lib/conversions";
import { redirect } from "next/navigation";
import type { Query } from "@fsd/entities/solution";
import { getSolutionRequest } from "@fsd/entities/solution/api";
import { getSolutionQueriesRequest } from "@fsd/entities/query/api/queries.server";
import { buildComparisonChartRows } from "@fsd/features/version-comparison/lib/build-comparison-chart-rows";
import { isRedirectError } from "next/dist/client/components/redirect-error";

/**
 * Errors a read cannot recover from: Next.js redirects and the auth failures the
 * loader maps to a redirect.
 */
function isFatalReadError(error: unknown): boolean {
	if (isRedirectError(error)) return true;

	return (
		error instanceof Error &&
		(error.message === "UNAUTHORIZED" || error.message === "FORBIDDEN")
	);
}

/**
 * Comparison page loader. Besides the solution data, it returns the metrics and
 * completude rows of the saved versions, computed here on the server instead of
 * on mount in the dashboard (T5, S4). Real-time metrics of the modeling canvas
 * stay client-side.
 *
 * The two reads still run in parallel, but only the solution is required: when
 * the queries read fails the page keeps rendering the metrics rows and reports
 * the completude as unavailable instead of falling into the error boundary
 * (T9, S8). Auth failures keep redirecting exactly as before.
 */
export async function getComparisonData(solutionId: string) {
	try {
		const [solutionResult, queriesResult] = await Promise.allSettled([
			getSolutionRequest(solutionId),
			getSolutionQueriesRequest(solutionId),
		]);

		if (solutionResult.status === "rejected") {
			throw solutionResult.reason;
		}

		if (
			queriesResult.status === "rejected" &&
			isFatalReadError(queriesResult.reason)
		) {
			throw queriesResult.reason;
		}

		const solution = transformSolutionModel(solutionResult.value);

		// `null` = the queries could not be read: the row builder omits the
		// completude rows instead of reporting a false 0%.
		let queries: Query[] | null = null;
		if (queriesResult.status === "fulfilled") {
			queries = queriesResult.value;
		} else {
			console.error(
				"Failed to load the solution queries; the completude is unavailable for this request:",
				queriesResult.reason,
			);
		}

		return {
			...solution,
			...buildComparisonChartRows(solution.versions, queries),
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
