import { describe, expect, it } from "vitest";
import { getTranslation } from "./index";
import { en } from "./en";
import { es } from "./es";

/** Every new string of the create-from-template flow must exist in both locales. */
const CREATE_FROM_TEMPLATE_KEYS = [
	"projects.createWithTemplateButton",
	"modals.createFromTemplate.title",
	"modals.createFromTemplate.nameLabel",
	"modals.createFromTemplate.namePlaceholder",
	"modals.createFromTemplate.templatesLabel",
	"modals.createFromTemplate.templatesHint",
	"modals.createFromTemplate.listHint",
	"modals.createFromTemplate.loading",
	"modals.createFromTemplate.loadingNote",
	"modals.createFromTemplate.empty",
	"modals.createFromTemplate.errorTitle",
	"modals.createFromTemplate.errorBody",
	"modals.createFromTemplate.retry",
	"modals.createFromTemplate.detailPlaceholder",
	"modals.createFromTemplate.detailLoading",
	"modals.createFromTemplate.detailErrorTitle",
	"modals.createFromTemplate.detailErrorBody",
	"modals.createFromTemplate.detailRetry",
	"modals.createFromTemplate.opensOnCreate",
	"modals.createFromTemplate.queriesLabel",
	"modals.createFromTemplate.fields",
	"modals.createFromTemplate.schemaAlt",
	"modals.createFromTemplate.creating",
	"modals.createFromTemplate.creatingNote",
	"modals.createFromTemplate.readyNote",
	"modals.createFromTemplate.createError",
	"modals.createFromTemplate.meta.oneVersion",
	"modals.createFromTemplate.meta.manyVersions",
	"modals.createFromTemplate.meta.oneTable",
	"modals.createFromTemplate.meta.manyTables",
	"modals.createFromTemplate.meta.oneQuery",
	"modals.createFromTemplate.meta.manyQueries",
	"modals.createFromTemplate.meta.separator",
] as const;

describe("create-from-template translations", () => {
	it.each(CREATE_FROM_TEMPLATE_KEYS)(
		"provides English and Spanish copy for %s",
		(key) => {
			expect(getTranslation(en, key)).not.toBe(key);
			expect(getTranslation(es, key)).not.toBe(key);
		},
	);
});
