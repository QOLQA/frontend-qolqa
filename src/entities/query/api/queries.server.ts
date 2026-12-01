import { serverFetchWithAuth } from "@fsd/shared/api/server";
import type { Query } from "@fsd/entities/solution";

/**
 * Server-driven read: the comparison page loader needs the solution queries
 * before its first render, so it reads them with the server auth cookie
 * instead of the `/api` BFF proxy the interactive editor uses
 * (`./queries.ts`).
 *
 * Deliberately not re-exported from `./index.ts`: it reaches `next/headers`
 * through `serverFetchWithAuth`, and that barrel is also imported by client
 * components.
 */
export async function getSolutionQueriesRequest(
	solutionId: string,
): Promise<Query[]> {
	const response = await serverFetchWithAuth(`/queries/solution/${solutionId}`);

	if (!response.ok) {
		if (response.status === 401) {
			throw new Error("UNAUTHORIZED");
		}
		if (response.status === 403) {
			throw new Error("FORBIDDEN");
		}
		throw new Error("Failed to fetch queries");
	}

	return response.json();
}
