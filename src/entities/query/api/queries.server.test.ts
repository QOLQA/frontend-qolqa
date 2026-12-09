import { beforeEach, describe, expect, it, vi } from "vitest";

const { mockServerFetchWithAuth } = vi.hoisted(() => ({
	mockServerFetchWithAuth: vi.fn(),
}));

vi.mock("@fsd/shared/api/server", () => ({
	serverFetchWithAuth: mockServerFetchWithAuth,
}));

import { getSolutionQueriesRequest } from "./queries.server";

const okResponse = (data: unknown) => ({
	ok: true,
	status: 200,
	json: () => Promise.resolve(data),
});

const errorResponse = (status: number) => ({
	ok: false,
	status,
	json: () => Promise.resolve({ detail: "error" }),
});

beforeEach(() => {
	mockServerFetchWithAuth.mockReset();
});

describe("getSolutionQueriesRequest", () => {
	it("reads the solution queries through serverFetchWithAuth", async () => {
		const queries = [
			{
				_id: "query-1",
				full_query: "SELECT * FROM users",
				collections: ["users"],
				highlighted_words: [],
			},
		];
		mockServerFetchWithAuth.mockResolvedValueOnce(okResponse(queries));

		await expect(getSolutionQueriesRequest("solution-1")).resolves.toEqual(
			queries,
		);
		expect(mockServerFetchWithAuth).toHaveBeenCalledWith(
			"/queries/solution/solution-1",
		);
	});

	it("keeps the UNAUTHORIZED/FORBIDDEN codes getComparisonData maps", async () => {
		mockServerFetchWithAuth.mockResolvedValueOnce(errorResponse(401));
		await expect(getSolutionQueriesRequest("solution-1")).rejects.toThrow(
			"UNAUTHORIZED",
		);

		mockServerFetchWithAuth.mockResolvedValueOnce(errorResponse(403));
		await expect(getSolutionQueriesRequest("solution-1")).rejects.toThrow(
			"FORBIDDEN",
		);

		mockServerFetchWithAuth.mockResolvedValueOnce(errorResponse(500));
		await expect(getSolutionQueriesRequest("solution-1")).rejects.toThrow(
			"Failed to fetch queries",
		);
	});
});
