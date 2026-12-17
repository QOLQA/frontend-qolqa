import { describe, expect, it } from "vitest";
import { getTranslation } from "@fsd/shared/i18n";
import { en } from "@fsd/shared/i18n/en";
import { es } from "@fsd/shared/i18n/es";
import {
	chapterProgress,
	EXAMPLE_TOUR_CHAPTERS,
	EXAMPLE_TOUR_STEPS,
	findStepIndex,
	hasTourProgress,
	TOUR_CHAPTERS,
	TOUR_STEPS,
	tourSelector,
} from "./tour-steps";

const stepOf = (steps: typeof TOUR_STEPS, index: number) => {
	const found = steps[index];
	if (!found) throw new Error(`missing step ${index}`);
	return found;
};

describe("hasTourProgress", () => {
	it("does not count the unanswered welcome card of the full tutorial", () => {
		expect(hasTourProgress("full", 0)).toBe(false);
		expect(hasTourProgress("full", 1)).toBe(true);
	});

	it("counts the example from its first step, which the user chose", () => {
		expect(hasTourProgress("example", 0)).toBe(true);
	});
});

describe("chapterProgress", () => {
	it("reports the chapter of a step out of its track's chapters", () => {
		const index = findStepIndex("exampleQueries", "example");
		expect(chapterProgress("example", stepOf(EXAMPLE_TOUR_STEPS, index))).toEqual({
			chapter: 3,
			total: EXAMPLE_TOUR_CHAPTERS.length,
		});
	});

	it("clamps the closing steps to the last chapter", () => {
		const exampleFinish = stepOf(EXAMPLE_TOUR_STEPS, EXAMPLE_TOUR_STEPS.length - 1);
		const fullFinish = stepOf(TOUR_STEPS, TOUR_STEPS.length - 1);
		expect(chapterProgress("example", exampleFinish).chapter).toBe(
			EXAMPLE_TOUR_CHAPTERS.length,
		);
		expect(chapterProgress("full", fullFinish).chapter).toBe(TOUR_CHAPTERS.length);
	});
});

const SIDEBAR_ICON = {
	Queries: tourSelector("sidebar-queries"),
	Metrics: tourSelector("sidebar-metrics"),
} as const;

describe.each([
	["full", TOUR_STEPS],
	["example", EXAMPLE_TOUR_STEPS],
] as const)("the %s tour", (_track, steps) => {
	it("lets the user open each sidebar panel from its icon before using it", () => {
		steps.forEach((current, index) => {
			const panel = current.panel;
			if (panel !== "Queries" && panel !== "Metrics") return;
			const previous = steps[index - 1];
			if (previous?.panel === panel) return;
			// The panel appears here for the first time: the step before must
			// have the user click its icon, not open it for them.
			expect(previous?.advanceOnClick, `${current.id} opens ${panel}`).toBe(
				SIDEBAR_ICON[panel],
			);
		});
	});

	it("has a title and a body for every step in English and Spanish", () => {
		for (const { id } of steps) {
			for (const field of ["title", "body"]) {
				const key = `tour.steps.${id}.${field}`;
				expect(getTranslation(en, key), key).not.toBe(key);
				expect(getTranslation(es, key), key).not.toBe(key);
			}
		}
	});
});
