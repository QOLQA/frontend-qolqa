"use server";

/**
 * Template reads (backend `GET /templates` and `GET /templates/:slug`) — S6, S10.
 *
 * The picker modal loads the list from the client when it opens and again on
 * "retry", and loads one template's detail when the user selects it, so these
 * reads are server actions like the other user-triggered calls
 * (`pages/projects/model/actions.ts`): the browser never sees BACKEND_URL or the
 * session token, and failures come back as a typed `ActionResult` the modal can
 * render as its error state instead of a thrown error.
 *
 * The body is validated at runtime because the backend contract is external; a
 * payload that does not match it is reported as `invalidResponseFailure`.
 */

import { serverFetchWithAuth } from "@fsd/shared/api/server";
import {
	failureFromResponse,
	invalidResponseFailure,
	networkFailure,
	type ActionFailure,
	type ActionResult,
} from "@fsd/shared/api/action-results";
import type {
	TemplateDetail,
	TemplateListItem,
	TemplatePreview,
	TemplateQuery,
	TemplateTable,
	TemplateVersion,
} from "../model/template";

const TEMPLATES_ENDPOINT = "/templates";
const INVALID_TEMPLATE_MESSAGE = "El identificador de la plantilla no es válido";
const INVALID_INPUT_STATUS = 400;
/** Slug chosen by the backend (`GET /templates`): lowercase letters, digits, dashes. */
const TEMPLATE_SLUG_PATTERN = /^[a-z0-9-]+$/;

const readJson = async (response: Response): Promise<unknown> => {
	try {
		return await response.json();
	} catch {
		return null;
	}
};

/** `serverFetchWithAuth` throws when the backend is unreachable; report it as data. */
const sendToBackend = async (endpoint: string): Promise<Response | null> => {
	try {
		return await serverFetchWithAuth(endpoint);
	} catch {
		return null;
	}
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
	typeof value === "object" && value !== null;

const isNonNegativeInteger = (value: unknown): value is number =>
	typeof value === "number" && Number.isInteger(value) && value >= 0;

const isFiniteNumber = (value: unknown): value is number =>
	typeof value === "number" && Number.isFinite(value);

/** The slug is the key `POST /solutions` receives, so a blank one is unusable. */
const isNonBlankString = (value: unknown): value is string =>
	typeof value === "string" && value.trim().length > 0;

const isString = (value: unknown): value is string => typeof value === "string";

const isTemplateListItem = (value: unknown): value is TemplateListItem =>
	isRecord(value) &&
	isNonBlankString(value.slug) &&
	isString(value.name) &&
	isString(value.description) &&
	isNonNegativeInteger(value.versions_count) &&
	isNonNegativeInteger(value.queries_count);

const isTemplateList = (value: unknown): value is TemplateListItem[] =>
	Array.isArray(value) && value.every(isTemplateListItem);

const isPreviewNode = (value: unknown) =>
	isRecord(value) &&
	isNonBlankString(value.id) &&
	isFiniteNumber(value.x) &&
	isFiniteNumber(value.y) &&
	isNonNegativeInteger(value.submodel) &&
	isNonNegativeInteger(value.cols) &&
	isNonNegativeInteger(value.nested_rows);

const isPreviewEdge = (value: unknown) =>
	isRecord(value) &&
	isNonBlankString(value.source) &&
	isNonBlankString(value.target);

const isPreview = (value: unknown): value is TemplatePreview =>
	isRecord(value) &&
	Array.isArray(value.nodes) &&
	value.nodes.every(isPreviewNode) &&
	Array.isArray(value.edges) &&
	value.edges.every(isPreviewEdge) &&
	isNonNegativeInteger(value.total_nodes);

const isTemplateTable = (value: unknown): value is TemplateTable =>
	isRecord(value) &&
	isNonBlankString(value.name) &&
	isNonNegativeInteger(value.fields_count);

const isTemplateVersion = (value: unknown): value is TemplateVersion =>
	isRecord(value) &&
	isNonBlankString(value.name) &&
	isString(value.purpose) &&
	Array.isArray(value.tables) &&
	value.tables.every(isTemplateTable) &&
	isPreview(value.preview);

/** A blank query has no first line to label it, so it is not renderable. */
const isTemplateQuery = (value: unknown): value is TemplateQuery =>
	isRecord(value) &&
	isNonBlankString(value.full_query) &&
	Array.isArray(value.collections) &&
	value.collections.every(isNonBlankString);

const isTemplateDetail = (value: unknown): value is TemplateDetail =>
	isRecord(value) &&
	isNonBlankString(value.slug) &&
	isString(value.name) &&
	isString(value.description) &&
	isNonNegativeInteger(value.versions_count) &&
	isNonNegativeInteger(value.queries_count) &&
	isNonNegativeInteger(value.tables_count) &&
	Array.isArray(value.versions) &&
	value.versions.every(isTemplateVersion) &&
	Array.isArray(value.queries) &&
	value.queries.every(isTemplateQuery);

/** Rebuilt from the contract fields only, so backend extras never leak out. */
const toTemplateListItem = (item: TemplateListItem): TemplateListItem => ({
	slug: item.slug,
	name: item.name,
	description: item.description,
	versions_count: item.versions_count,
	queries_count: item.queries_count,
});

const toTemplateVersion = (version: TemplateVersion): TemplateVersion => ({
	name: version.name,
	purpose: version.purpose,
	tables: version.tables.map((table) => ({
		name: table.name,
		fields_count: table.fields_count,
	})),
	preview: {
		nodes: version.preview.nodes.map((node) => ({
			id: node.id,
			x: node.x,
			y: node.y,
			submodel: node.submodel,
			cols: node.cols,
			nested_rows: node.nested_rows,
		})),
		edges: version.preview.edges.map((edge) => ({
			source: edge.source,
			target: edge.target,
		})),
		total_nodes: version.preview.total_nodes,
	},
});

const toTemplateDetail = (detail: TemplateDetail): TemplateDetail => ({
	slug: detail.slug,
	name: detail.name,
	description: detail.description,
	versions_count: detail.versions_count,
	queries_count: detail.queries_count,
	tables_count: detail.tables_count,
	versions: detail.versions.map(toTemplateVersion),
	queries: detail.queries.map((query) => ({
		full_query: query.full_query,
		collections: [...query.collections],
	})),
});

const invalidTemplateSlugFailure = (): ActionFailure => ({
	ok: false,
	status: INVALID_INPUT_STATUS,
	detail: INVALID_TEMPLATE_MESSAGE,
});

/**
 * Lists the templates the picker offers. An empty list is a success so the
 * modal can show its empty state.
 *
 * One malformed item invalidates the whole list instead of being dropped: a
 * partial list would render rows without their counts, and an unvalidated slug
 * would reach `POST /solutions`.
 */
export async function getTemplates(): Promise<ActionResult<TemplateListItem[]>> {
	const response = await sendToBackend(TEMPLATES_ENDPOINT);
	if (!response) return networkFailure();
	if (!response.ok) {
		return failureFromResponse(response.status, await readJson(response));
	}

	const body = await readJson(response);
	if (!isTemplateList(body)) return invalidResponseFailure();

	return { ok: true, data: body.map(toTemplateListItem) };
}

/**
 * Reads one template's detail: its versions (with tables and thumbnail data)
 * and its sample queries — S10.
 *
 * The slug is validated before the request so an unusable key never reaches the
 * backend (`GET /templates/:slug`); a `404` for an unknown or inactive slug is
 * passed through as a failure, so the picker can show its detail error state.
 * One malformed version, preview or query invalidates the whole detail: a
 * partially drawn schema would misrepresent what the user gets on create.
 */
export async function getTemplate(
	slug: string,
): Promise<ActionResult<TemplateDetail>> {
	const trimmed = slug.trim();
	if (!TEMPLATE_SLUG_PATTERN.test(trimmed)) return invalidTemplateSlugFailure();

	const response = await sendToBackend(
		`${TEMPLATES_ENDPOINT}/${encodeURIComponent(trimmed)}`,
	);
	if (!response) return networkFailure();
	if (!response.ok) {
		return failureFromResponse(response.status, await readJson(response));
	}

	const body = await readJson(response);
	if (!isTemplateDetail(body)) return invalidResponseFailure();

	return { ok: true, data: toTemplateDetail(body) };
}
