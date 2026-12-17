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
	"modals.createFromTemplate.subtitle",
	"modals.createFromTemplate.recommended",
	"modals.createFromTemplate.compares",
	"modals.createFromTemplate.versus",
	"modals.createFromTemplate.showDetail",
	"modals.createFromTemplate.hideDetail",
	"modals.createFromTemplate.loading",
	"modals.createFromTemplate.empty",
	"modals.createFromTemplate.errorTitle",
	"modals.createFromTemplate.errorBody",
	"modals.createFromTemplate.retry",
	"modals.createFromTemplate.detailLoading",
	"modals.createFromTemplate.detailErrorTitle",
	"modals.createFromTemplate.detailRetry",
	"modals.createFromTemplate.opensOnCreate",
	"modals.createFromTemplate.queriesLabel",
	"modals.createFromTemplate.fields",
	"modals.createFromTemplate.schemaAlt",
	"modals.createFromTemplate.creating",
	"modals.createFromTemplate.createError",
	"modals.createFromTemplate.meta.oneVersion",
	"modals.createFromTemplate.meta.manyVersions",
	"modals.createFromTemplate.meta.oneTable",
	"modals.createFromTemplate.meta.manyTables",
	"modals.createFromTemplate.meta.oneQuery",
	"modals.createFromTemplate.meta.manyQueries",
	"modals.createFromTemplate.meta.separator",
] as const;

/** The first-visit welcome and the short walkthrough over a template project. */
const ONBOARDING_KEYS = [
	...[
		"title",
		"subtitle",
		"exampleBadge",
		"exampleTitle",
		"exampleBody",
		"learnSchema",
		"learnCompare",
		"learnWhy",
		"exampleTime",
		"exampleCta",
		"exampleCreating",
		"tutorialBadge",
		"tutorialTitle",
		"tutorialBody",
		"tutorialTime",
		"tutorialCta",
		"tutorialCreating",
		"moreTemplates",
		"createError",
	].map((key) => `tour.firstVisit.${key}`),
	...["schema", "versions", "queries", "tryIt"].map(
		(key) => `tour.chapters.${key}`,
	),
	...[
		"exampleKeepExploring",
		"exampleOwnProject",
		"exampleLearnFromScratch",
		"continueExample",
	].map(
		(key) => `tour.ui.${key}`,
	),
];

describe("onboarding translations", () => {
	it.each(ONBOARDING_KEYS)("provides English and Spanish copy for %s", (key) => {
		expect(getTranslation(en, key)).not.toBe(key);
		expect(getTranslation(es, key)).not.toBe(key);
	});
});

describe("create-from-template translations", () => {
	it.each(CREATE_FROM_TEMPLATE_KEYS)(
		"provides English and Spanish copy for %s",
		(key) => {
			expect(getTranslation(en, key)).not.toBe(key);
			expect(getTranslation(es, key)).not.toBe(key);
		},
	);
});
