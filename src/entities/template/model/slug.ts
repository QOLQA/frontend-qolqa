import type { ActionFailure } from "@fsd/shared/api/action-results";

/**
 * Single source of truth for template slug validation — S5, S10.
 *
 * A slug is the immutable key of `GET /templates/:slug` and the `template`
 * field of `POST /solutions`, so `getTemplate` (`entities/template`) and
 * `createSolution` (`pages/projects`) must accept and reject exactly the same
 * values and report the same failure. Kept out of the `"use server"` action
 * modules because those may only export async functions.
 *
 * Callers trim their input first: a blank slug already means "no template" for
 * creation, and `getTemplate` rejects it explicitly.
 */

/** Message both callers show for a slug the backend would never accept. */
export const INVALID_TEMPLATE_SLUG_MESSAGE =
	"El identificador de la plantilla no es válido";

const INVALID_TEMPLATE_SLUG_STATUS = 400;

/** Slug chosen by the backend (`GET /templates`): lowercase letters, digits, dashes. */
const TEMPLATE_SLUG_PATTERN = /^[a-z0-9-]+$/;

/** True when `value` is a slug the backend contract accepts. */
export const isTemplateSlug = (value: string): boolean =>
	TEMPLATE_SLUG_PATTERN.test(value);

/** The 400 failure both callers return instead of sending an unusable slug. */
export const invalidTemplateSlugFailure = (): ActionFailure => ({
	ok: false,
	status: INVALID_TEMPLATE_SLUG_STATUS,
	detail: INVALID_TEMPLATE_SLUG_MESSAGE,
});
