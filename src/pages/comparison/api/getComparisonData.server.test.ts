import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Query, SolutionModel } from "@fsd/entities/solution";

const { mockGetSolutionRequest, mockGetSolutionQueriesRequest, mockRedirect } =
	vi.hoisted(() => ({
		mockGetSolutionRequest: vi.fn(),
		mockGetSolutionQueriesRequest: vi.fn(),
		mockRedirect: vi.fn(),
	}));

vi.mock("@fsd/entities/solution/api", () => ({
	getSolutionRequest: mockGetSolutionRequest,
}));

vi.mock("@fsd/entities/query/api/queries.server", () => ({
	getSolutionQueriesRequest: mockGetSolutionQueriesRequest,
}));

vi.mock("next/navigation", () => ({
	redirect: mockRedirect,
}));

import { getComparisonData } from "./getComparisonData.server";

/**
 * The comparison page loader returns the chart rows the dashboard renders (T5),
 * computed from the saved versions and the solution queries it fetches on the
 * server, plus the data it already returned. The 401/403 redirects are the
 * loader's pre-existing contract and must not move.
 */

const solution: SolutionModel = {
	_id: "solution-1",
	name: "Proyecto A",
	last_version_saved: "version-1",
	src_img: "",
	versions: [
		{
			_id: "version-1",
			description: "Modelo A",
			solution_id: "solution-1",
			submodels: [
				{
					nodes: [
						{
							id: "users",
							name: "users",
							type: "table",
							position: { x: 0, y: 0 },
							cols: [{ id: "c1", name: "id", type: "PRIMARY_KEY" }],
						},
					],
					edges: [],
				},
			],
		},
	],
};

const queries: Query[] = [
	{
		_id: "q1",
		full_query: "SELECT * FROM users",
		collections: ["users"],
		highlighted_words: [],
	},
	{
		_id: "q2",
		full_query: "SELECT * FROM missing_collection",
		collections: ["missing_collection"],
		highlighted_words: [],
	},
];

beforeEach(() => {
	mockGetSolutionRequest.mockReset();
	mockGetSolutionQueriesRequest.mockReset();
	mockRedirect.mockReset();
	mockRedirect.mockImplementation((path: string) => {
		throw new Error(`NEXT_REDIRECT:${path}`);
	});
	mockGetSolutionRequest.mockResolvedValue(solution);
	mockGetSolutionQueriesRequest.mockResolvedValue(queries);
});

describe("getComparisonData", () => {
	it("returns the chart rows computed from the fetched versions and queries", async () => {
		const data = await getComparisonData("solution-1");

		expect(data.metricsChartData).toEqual([
			{
				schema: "Modelo A",
				access_pattern: 0,
				// Una única columna simple (1 * 0.51), sin anidamiento ni relaciones.
				recovery_cost: 0.51,
				redundancy: 0,
				submodels: [
					{
						schema: "e1",
						submodelIndex: 0,
						access_pattern: 0,
						recovery_cost: 0.51,
						redundancy: 0,
					},
				],
			},
		]);
		expect(data.completudeChartData).toEqual([
			{
				schema: "Modelo A",
				// 1 de 2 consultas se resuelve contra las colecciones del modelo.
				completude: 50,
				submodels: [{ schema: "e1", submodelIndex: 0, completude: 50 }],
			},
		]);
	});

	it("keeps the solution data it already returned", async () => {
		const data = await getComparisonData("solution-1");

		expect(data.name).toBe("Proyecto A");
		expect(data.solutionId).toBe("solution-1");
		expect(data.last_version_saved).toBe("version-1");
		expect(data.versions).toHaveLength(1);
		expect(data.versions[0].description).toBe("Modelo A");
		expect(data.versions[0].nodes.map((node) => node.data.label)).toEqual([
			"users",
		]);
	});

	it("fetches the solution and its queries once each", async () => {
		await getComparisonData("solution-1");

		expect(mockGetSolutionRequest).toHaveBeenCalledTimes(1);
		expect(mockGetSolutionQueriesRequest).toHaveBeenCalledTimes(1);
		expect(mockGetSolutionRequest).toHaveBeenCalledWith("solution-1");
		expect(mockGetSolutionQueriesRequest).toHaveBeenCalledWith("solution-1");
	});

	it("redirects to /login when the solution read is unauthorized", async () => {
		mockGetSolutionRequest.mockRejectedValue(new Error("UNAUTHORIZED"));

		await expect(getComparisonData("solution-1")).rejects.toThrow(
			"NEXT_REDIRECT:/login",
		);
		expect(mockRedirect).toHaveBeenCalledWith("/login");
	});

	it("redirects to /projects when the solution read is forbidden", async () => {
		mockGetSolutionRequest.mockRejectedValue(new Error("FORBIDDEN"));

		await expect(getComparisonData("solution-1")).rejects.toThrow(
			"NEXT_REDIRECT:/projects",
		);
		expect(mockRedirect).toHaveBeenCalledWith("/projects");
	});

	it("redirects to /login when the queries read is unauthorized", async () => {
		mockGetSolutionQueriesRequest.mockRejectedValue(new Error("UNAUTHORIZED"));

		await expect(getComparisonData("solution-1")).rejects.toThrow(
			"NEXT_REDIRECT:/login",
		);
		expect(mockRedirect).toHaveBeenCalledWith("/login");
	});

	it("redirects to /projects when the queries read is forbidden", async () => {
		mockGetSolutionQueriesRequest.mockRejectedValue(new Error("FORBIDDEN"));

		await expect(getComparisonData("solution-1")).rejects.toThrow(
			"NEXT_REDIRECT:/projects",
		);
		expect(mockRedirect).toHaveBeenCalledWith("/projects");
	});

	it("rethrows an unrelated error instead of redirecting", async () => {
		mockGetSolutionRequest.mockRejectedValue(new Error("ECONNRESET"));

		await expect(getComparisonData("solution-1")).rejects.toThrow("ECONNRESET");
		expect(mockRedirect).not.toHaveBeenCalled();
	});

	it("resolves with the same metrics rows and no completude when the queries read fails", async () => {
		const expected = await getComparisonData("solution-1");

		// El loader registra la lectura fallida en el servidor; no ensucia el log del test.
		const consoleError = vi
			.spyOn(console, "error")
			.mockImplementation(() => {});

		mockGetSolutionQueriesRequest.mockRejectedValue(
			new Error("Failed to fetch queries"),
		);

		const data = await getComparisonData("solution-1");

		// Las métricas no dependen de las consultas: se calculan igual.
		expect(data.metricsChartData).toEqual(expected.metricsChartData);
		expect(data.metricsChartData.map((row) => row.schema)).toEqual([
			"Modelo A",
		]);
		// La completitud no se inventa (nada de 0%): queda explícitamente ausente.
		expect(data.completudeChartData).toBeNull();
		expect(mockRedirect).not.toHaveBeenCalled();

		consoleError.mockRestore();
	});
});
