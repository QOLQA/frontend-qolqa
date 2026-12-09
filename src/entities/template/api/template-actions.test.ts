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
import { getTemplate, getTemplates } from "./template-actions";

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

const INVALID_TEMPLATE_SLUG = {
	ok: false,
	status: 400,
	detail: "El identificador de la plantilla no es válido",
};

const v1 = {
	name: "project v1.0",
	purpose: "Normalizada: referencias entre colecciones",
	tables: [
		{ name: "customers", fields_count: 6 },
		{ name: "orders", fields_count: 5 },
	],
	preview: {
		nodes: [
			{ id: "customers", x: 0, y: 0, submodel: 0, cols: 2, nested_rows: 1 },
			{ id: "orders", x: 400, y: 0, submodel: 1, cols: 1, nested_rows: 0 },
		],
		edges: [{ source: "customers", target: "orders" }],
		total_nodes: 2,
	},
};

const v2 = {
	name: "project v2.0",
	purpose: "Embebida: pedidos con productos anidados",
	tables: [{ name: "orders", fields_count: 9 }],
	preview: {
		nodes: [
			{ id: "orders", x: 0, y: 0, submodel: 1, cols: 3, nested_rows: 6 },
		],
		edges: [],
		total_nodes: 1,
	},
};

const ecommerceDetail = {
	slug: "ecommerce",
	name: "E-commerce simple",
	description: "Productos, clientes, pedidos y pagos",
	versions_count: 2,
	queries_count: 2,
	tables_count: 5,
	versions: [v1, v2],
	queries: [
		{
			full_query: "Listar productos por categoría con su stock",
			collections: ["products"],
		},
		{
			full_query: "Obtener los pedidos de un cliente",
			collections: ["customers", "orders"],
		},
	],
};

const detailOf = (overrides: Record<string, unknown> = {}) => ({
	...ecommerceDetail,
	...overrides,
});

const versionOf = (overrides: Record<string, unknown>) => ({
	...ecommerceDetail,
	versions: [{ ...v1, ...overrides }],
});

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

describe("getTemplate", () => {
	it("reads one template by its encoded slug with the server session", async () => {
		mockServerFetchWithAuth.mockResolvedValueOnce(
			jsonResponse(200, { ...ecommerceDetail, slug: "travel-agency" }),
		);

		await expect(getTemplate("travel-agency")).resolves.toEqual({
			ok: true,
			data: { ...ecommerceDetail, slug: "travel-agency" },
		});
		expect(mockServerFetchWithAuth).toHaveBeenCalledTimes(1);
		expect(mockServerFetchWithAuth).toHaveBeenCalledWith(
			"/templates/travel-agency",
		);
	});

	it("maps to exactly the S10 contract fields, dropping backend extras", async () => {
		mockServerFetchWithAuth.mockResolvedValueOnce(
			jsonResponse(200, {
				...ecommerceDetail,
				_id: "tpl-1",
				icon: "cart",
				versions: [{ ...v1, _id: "ver-1" }, v2],
				queries: [{ ...ecommerceDetail.queries[0], _id: "q-1" }, ecommerceDetail.queries[1]],
			}),
		);

		await expect(getTemplate("ecommerce")).resolves.toEqual({
			ok: true,
			data: ecommerceDetail,
		});
	});

	it("passes a 404 for an unknown or inactive slug through as a failure", async () => {
		mockServerFetchWithAuth.mockResolvedValueOnce(
			jsonResponse(404, { detail: "template not found" }),
		);

		await expect(getTemplate("blog-cms")).resolves.toEqual({
			ok: false,
			status: 404,
			detail: "template not found",
		});
	});

	it("keeps the 404 status when the backend sends no detail", async () => {
		mockServerFetchWithAuth.mockResolvedValueOnce(jsonResponse(404, {}));

		await expect(getTemplate("blog-cms")).resolves.toEqual({
			ok: false,
			status: 404,
		});
	});

	it("returns other HTTP errors instead of throwing", async () => {
		mockServerFetchWithAuth.mockResolvedValueOnce(
			jsonResponse(500, { detail: "templates store unavailable" }),
		);

		await expect(getTemplate("ecommerce")).resolves.toEqual({
			ok: false,
			status: 500,
			detail: "templates store unavailable",
		});
	});

	it("maps an unreachable backend to a network failure", async () => {
		mockServerFetchWithAuth.mockRejectedValueOnce(
			new TypeError("fetch failed"),
		);

		await expect(getTemplate("ecommerce")).resolves.toEqual({
			ok: false,
			status: 0,
			detail: ACTION_NETWORK_ERROR_MESSAGE,
		});
	});

	it("rejects a body that is not valid JSON", async () => {
		mockServerFetchWithAuth.mockResolvedValueOnce(brokenJsonResponse());

		await expect(getTemplate("ecommerce")).resolves.toEqual(INVALID_RESPONSE);
	});

	it("rejects a body that is not an object", async () => {
		mockServerFetchWithAuth.mockResolvedValueOnce(jsonResponse(200, null));

		await expect(getTemplate("ecommerce")).resolves.toEqual(INVALID_RESPONSE);

		mockServerFetchWithAuth.mockResolvedValueOnce(
			jsonResponse(200, [ecommerceDetail]),
		);

		await expect(getTemplate("ecommerce")).resolves.toEqual(INVALID_RESPONSE);
	});

	it("rejects a body missing a top-level S10 field", async () => {
		mockServerFetchWithAuth.mockResolvedValueOnce(
			jsonResponse(200, detailOf({ tables_count: undefined })),
		);

		await expect(getTemplate("ecommerce")).resolves.toEqual(INVALID_RESPONSE);

		mockServerFetchWithAuth.mockResolvedValueOnce(
			jsonResponse(200, detailOf({ description: null })),
		);

		await expect(getTemplate("ecommerce")).resolves.toEqual(INVALID_RESPONSE);
	});

	it("rejects counts that are not non-negative integers", async () => {
		mockServerFetchWithAuth.mockResolvedValueOnce(
			jsonResponse(200, detailOf({ tables_count: -1 })),
		);

		await expect(getTemplate("ecommerce")).resolves.toEqual(INVALID_RESPONSE);

		mockServerFetchWithAuth.mockResolvedValueOnce(
			jsonResponse(200, detailOf({ versions_count: 1.5 })),
		);

		await expect(getTemplate("ecommerce")).resolves.toEqual(INVALID_RESPONSE);
	});

	it("rejects versions that are not a list of complete versions", async () => {
		mockServerFetchWithAuth.mockResolvedValueOnce(
			jsonResponse(200, detailOf({ versions: "two" })),
		);

		await expect(getTemplate("ecommerce")).resolves.toEqual(INVALID_RESPONSE);

		mockServerFetchWithAuth.mockResolvedValueOnce(
			jsonResponse(200, versionOf({ purpose: null })),
		);

		await expect(getTemplate("ecommerce")).resolves.toEqual(INVALID_RESPONSE);

		mockServerFetchWithAuth.mockResolvedValueOnce(
			jsonResponse(200, versionOf({ tables: [{ name: "orders" }] })),
		);

		await expect(getTemplate("ecommerce")).resolves.toEqual(INVALID_RESPONSE);
	});

	it("rejects a version whose preview breaks the thumbnail shape", async () => {
		mockServerFetchWithAuth.mockResolvedValueOnce(
			jsonResponse(
				200,
				versionOf({
					preview: {
						nodes: [{ id: "orders", x: 0, y: 0, submodel: 0, cols: 1 }],
						edges: [],
						total_nodes: 1,
					},
				}),
			),
		);

		await expect(getTemplate("ecommerce")).resolves.toEqual(INVALID_RESPONSE);

		mockServerFetchWithAuth.mockResolvedValueOnce(
			jsonResponse(
				200,
				versionOf({
					preview: {
						nodes: v1.preview.nodes,
						edges: [{ source: "customers" }],
						total_nodes: 2,
					},
				}),
			),
		);

		await expect(getTemplate("ecommerce")).resolves.toEqual(INVALID_RESPONSE);

		mockServerFetchWithAuth.mockResolvedValueOnce(
			jsonResponse(
				200,
				versionOf({ preview: { ...v1.preview, total_nodes: -2 } }),
			),
		);

		await expect(getTemplate("ecommerce")).resolves.toEqual(INVALID_RESPONSE);
	});

	it("rejects a version without a preview, the thumbnail needs one", async () => {
		mockServerFetchWithAuth.mockResolvedValueOnce(
			jsonResponse(200, versionOf({ preview: null })),
		);

		await expect(getTemplate("ecommerce")).resolves.toEqual(INVALID_RESPONSE);
	});

	it("rejects queries that are not a list of query and collections", async () => {
		mockServerFetchWithAuth.mockResolvedValueOnce(
			jsonResponse(
				200,
				detailOf({ queries: [{ full_query: "SELECT 1" }] }),
			),
		);

		await expect(getTemplate("ecommerce")).resolves.toEqual(INVALID_RESPONSE);

		mockServerFetchWithAuth.mockResolvedValueOnce(
			jsonResponse(
				200,
				detailOf({ queries: [{ full_query: "  ", collections: [] }] }),
			),
		);

		await expect(getTemplate("ecommerce")).resolves.toEqual(INVALID_RESPONSE);

		mockServerFetchWithAuth.mockResolvedValueOnce(
			jsonResponse(
				200,
				detailOf({ queries: [{ full_query: "SELECT 1", collections: [1] }] }),
			),
		);

		await expect(getTemplate("ecommerce")).resolves.toEqual(INVALID_RESPONSE);
	});

	// Decision: the slug is the key of `GET /templates/:slug` and of
	// `POST /solutions`, so an unusable one is rejected locally and never sent.
	it.each([
		["blank", "  "],
		["uppercase", "E-commerce"],
		["path traversal", "../admin"],
		["underscore", "e_commerce"],
		["slashes", "ecommerce/extra"],
	])("rejects a %s slug without calling the backend", async (_case, slug) => {
		await expect(getTemplate(slug)).resolves.toEqual(INVALID_TEMPLATE_SLUG);
		expect(mockServerFetchWithAuth).not.toHaveBeenCalled();
	});
});
