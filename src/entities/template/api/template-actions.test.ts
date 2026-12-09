import { beforeEach, describe, expect, it, vi } from "vitest";

const { mockServerFetchWithAuth } = vi.hoisted(() => ({
	mockServerFetchWithAuth: vi.fn(),
}));

vi.mock("@fsd/shared/api/server", () => ({
	serverFetchWithAuth: mockServerFetchWithAuth,
}));

import {
	ACTION_NETWORK_ERROR_MESSAGE,
} from "@fsd/shared/api/action-results";
import { getTemplates } from "./template-actions";

const INVALID_RESPONSE = {
	ok: false,
	status: 502,
	detail: "Respuesta inválida del servidor",
};

const jsonResponse = (status: number, body: unknown) => ({
	ok: status >= 200 && status < 300,
	status,
	json: () => Promise.resolve(body),
});

const brokenJsonResponse = (status = 200) => ({
	ok: true,
	status,
	json: () => Promise.reject(new SyntaxError("Unexpected token <")),
});

const ecommerce = {
	slug: "ecommerce",
	name: "E-commerce simple",
	description: "Productos, clientes, pedidos y pagos",
	versions_count: 2,
	queries_count: 6,
};

const travelAgency = {
	slug: "travel-agency",
	name: "Agencia de turismo",
	description: "Paquetes, reservas y clientes",
	versions_count: 2,
	queries_count: 4,
};

const bodyOf = (item: Record<string, unknown>) => [item];

beforeEach(() => {
	mockServerFetchWithAuth.mockReset();
});

describe("getTemplates", () => {
	it("reads the template list with the server session", async () => {
		mockServerFetchWithAuth.mockResolvedValueOnce(
			jsonResponse(200, [ecommerce, travelAgency]),
		);

		await expect(getTemplates()).resolves.toEqual({
			ok: true,
			data: [ecommerce, travelAgency],
		});
		expect(mockServerFetchWithAuth).toHaveBeenCalledTimes(1);
		expect(mockServerFetchWithAuth).toHaveBeenCalledWith("/templates");
	});

	it("maps to exactly the S6 contract fields, dropping backend extras", async () => {
		mockServerFetchWithAuth.mockResolvedValueOnce(
			jsonResponse(200, [{ ...ecommerce, _id: "tpl-1", icon: "cart" }]),
		);

		await expect(getTemplates()).resolves.toEqual({
			ok: true,
			data: [ecommerce],
		});
	});

	it("treats an empty list as a success so the picker can show its empty state", async () => {
		mockServerFetchWithAuth.mockResolvedValueOnce(jsonResponse(200, []));

		await expect(getTemplates()).resolves.toEqual({ ok: true, data: [] });
	});

	it("returns the backend detail instead of throwing on an HTTP error", async () => {
		mockServerFetchWithAuth.mockResolvedValueOnce(
			jsonResponse(500, { detail: "templates store unavailable" }),
		);

		await expect(getTemplates()).resolves.toEqual({
			ok: false,
			status: 500,
			detail: "templates store unavailable",
		});
	});

	it("keeps the status when the backend error has no detail", async () => {
		mockServerFetchWithAuth.mockResolvedValueOnce(jsonResponse(401, {}));

		await expect(getTemplates()).resolves.toEqual({
			ok: false,
			status: 401,
		});
	});

	it("maps an unreachable backend to a network failure", async () => {
		mockServerFetchWithAuth.mockRejectedValueOnce(
			new TypeError("fetch failed"),
		);

		await expect(getTemplates()).resolves.toEqual({
			ok: false,
			status: 0,
			detail: ACTION_NETWORK_ERROR_MESSAGE,
		});
	});

	it("rejects a body that is not valid JSON", async () => {
		mockServerFetchWithAuth.mockResolvedValueOnce(brokenJsonResponse());

		await expect(getTemplates()).resolves.toEqual(INVALID_RESPONSE);
	});

	it("rejects a body that is not a list", async () => {
		mockServerFetchWithAuth.mockResolvedValueOnce(
			jsonResponse(200, { templates: [ecommerce] }),
		);

		await expect(getTemplates()).resolves.toEqual(INVALID_RESPONSE);
	});

	it("rejects a null body", async () => {
		mockServerFetchWithAuth.mockResolvedValueOnce(jsonResponse(200, null));

		await expect(getTemplates()).resolves.toEqual(INVALID_RESPONSE);
	});

	// Decision: one malformed item invalidates the whole list. A partial list
	// would render cards whose counts are missing or whose slug cannot be posted
	// to `POST /solutions`, so the modal shows its error-with-retry state instead.
	it("rejects the whole list when an item is not an object", async () => {
		mockServerFetchWithAuth.mockResolvedValueOnce(
			jsonResponse(200, [ecommerce, null]),
		);

		await expect(getTemplates()).resolves.toEqual(INVALID_RESPONSE);
	});

	it("rejects the whole list when an item is missing a contract field", async () => {
		const incomplete = {
			slug: ecommerce.slug,
			name: ecommerce.name,
			description: ecommerce.description,
			versions_count: ecommerce.versions_count,
		};
		mockServerFetchWithAuth.mockResolvedValueOnce(
			jsonResponse(200, [ecommerce, incomplete]),
		);

		await expect(getTemplates()).resolves.toEqual(INVALID_RESPONSE);
	});

	it("rejects an item whose counts are not numbers", async () => {
		mockServerFetchWithAuth.mockResolvedValueOnce(
			jsonResponse(200, bodyOf({ ...ecommerce, versions_count: "2" })),
		);

		await expect(getTemplates()).resolves.toEqual(INVALID_RESPONSE);

		mockServerFetchWithAuth.mockResolvedValueOnce(
			jsonResponse(200, bodyOf({ ...ecommerce, queries_count: null })),
		);

		await expect(getTemplates()).resolves.toEqual(INVALID_RESPONSE);
	});

	it("rejects an item whose counts are not non-negative integers", async () => {
		mockServerFetchWithAuth.mockResolvedValueOnce(
			jsonResponse(200, bodyOf({ ...ecommerce, versions_count: -1 })),
		);

		await expect(getTemplates()).resolves.toEqual(INVALID_RESPONSE);

		mockServerFetchWithAuth.mockResolvedValueOnce(
			jsonResponse(200, bodyOf({ ...ecommerce, queries_count: 1.5 })),
		);

		await expect(getTemplates()).resolves.toEqual(INVALID_RESPONSE);
	});

	it("rejects an item whose text fields are not strings", async () => {
		mockServerFetchWithAuth.mockResolvedValueOnce(
			jsonResponse(200, bodyOf({ ...ecommerce, name: 42 })),
		);

		await expect(getTemplates()).resolves.toEqual(INVALID_RESPONSE);

		mockServerFetchWithAuth.mockResolvedValueOnce(
			jsonResponse(200, bodyOf({ ...ecommerce, description: null })),
		);

		await expect(getTemplates()).resolves.toEqual(INVALID_RESPONSE);
	});

	it("rejects an item with an empty slug, the key sent to POST /solutions", async () => {
		mockServerFetchWithAuth.mockResolvedValueOnce(
			jsonResponse(200, bodyOf({ ...ecommerce, slug: "  " })),
		);

		await expect(getTemplates()).resolves.toEqual(INVALID_RESPONSE);
	});
});
