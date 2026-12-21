import { describe, expect, it } from "vitest";

import {
	INVALID_TEMPLATE_SLUG_MESSAGE,
	invalidTemplateSlugFailure,
	isTemplateSlug,
} from "./slug";

// The slug is the key of `GET /templates/:slug` and the `template` field of
// `POST /solutions`, so the accepted set is exactly what the backend accepts.
describe("isTemplateSlug", () => {
	it.each(["ecommerce", "travel-agency2", "travel-agency", "blog-cms"])(
		"accepts the backend slug %s",
		(slug) => {
			expect(isTemplateSlug(slug)).toBe(true);
		},
	);

	it.each([
		["blank", ""],
		["uppercase", "Ecommerce"],
		["space", "e commerce"],
		["slash", "ecommerce/v2"],
		["underscore", "ecommerce_b"],
		["accent", "ñandú"],
		["quote", 'a"b'],
		["path traversal", "../admin"],
	])("rejects the %s slug", (_case, slug) => {
		expect(isTemplateSlug(slug)).toBe(false);
	});
});

// Both callers surface this exact body; it is the shared failure contract.
describe("invalidTemplateSlugFailure", () => {
	it("returns the shared message as a 400 failure", () => {
		expect(invalidTemplateSlugFailure()).toEqual({
			ok: false,
			status: 400,
			detail: INVALID_TEMPLATE_SLUG_MESSAGE,
		});
	});

	it("keeps the message the picker and the projects page already show", () => {
		expect(INVALID_TEMPLATE_SLUG_MESSAGE).toBe(
			"El identificador de la plantilla no es válido",
		);
	});
});
