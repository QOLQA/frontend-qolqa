"use server";

/**
 * Template reads (backend `GET /templates`) — S6.
 *
 * The picker modal loads the list from the client when it opens and again on
 * "retry", so this read is a server action like the other user-triggered calls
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
	type ActionResult,
} from "@fsd/shared/api/action-results";
import type { TemplateListItem } from "../model/template";

const TEMPLATES_ENDPOINT = "/templates";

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

/** The slug is the key `POST /solutions` receives, so a blank one is unusable. */
const isNonBlankString = (value: unknown): value is string =>
	typeof value === "string" && value.trim().length > 0;

const isTemplateListItem = (value: unknown): value is TemplateListItem =>
	isRecord(value) &&
	isNonBlankString(value.slug) &&
	typeof value.name === "string" &&
	typeof value.description === "string" &&
	isNonNegativeInteger(value.versions_count) &&
	isNonNegativeInteger(value.queries_count);

const isTemplateList = (value: unknown): value is TemplateListItem[] =>
	Array.isArray(value) && value.every(isTemplateListItem);

/** Rebuilt from the contract fields only, so backend extras never leak out. */
const toTemplateListItem = (item: TemplateListItem): TemplateListItem => ({
	slug: item.slug,
	name: item.name,
	description: item.description,
	versions_count: item.versions_count,
	queries_count: item.queries_count,
});

/**
 * Lists the templates the picker offers. An empty list is a success so the
 * modal can show its empty state.
 *
 * One malformed item invalidates the whole list instead of being dropped: a
 * partial list would render cards without their counts, and an unvalidated slug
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
