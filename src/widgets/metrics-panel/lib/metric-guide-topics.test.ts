import { describe, it, expect } from "vitest";
import { en } from "@fsd/shared/i18n/en";
import { es } from "@fsd/shared/i18n/es";
import { getTranslation } from "@fsd/shared/i18n";
import { METRIC_GUIDE } from "./metric-guide-topics";

const keyPaths = (value: unknown, prefix = ""): string[] =>
	value !== null && typeof value === "object"
		? Object.entries(value).flatMap(([key, child]) =>
				keyPaths(child, prefix ? `${prefix}.${key}` : key),
			)
		: [prefix];

describe("metrics guide copy", () => {
	it("has the same keys in English and Spanish", () => {
		expect(keyPaths(es.metricsGuide).sort()).toEqual(keyPaths(en.metricsGuide).sort());
	});

	it.each([
		["en", en],
		["es", es],
	])("has every text the guide renders in %s", (_locale, dict) => {
		for (const [topic, { parts, hasOutro }] of Object.entries(METRIC_GUIDE)) {
			const paths = [
				`metricsGuide.${topic}.name`,
				`metricsGuide.${topic}.intro`,
				...parts.flatMap((part) => [
					`metricsGuide.${topic}.parts.${part}.term`,
					`metricsGuide.${topic}.parts.${part}.text`,
				]),
				...(hasOutro ? [`metricsGuide.${topic}.outro`] : []),
			];
			for (const path of paths) {
				expect(getTranslation(dict, path), path).not.toBe(path);
			}
		}
	});
});
