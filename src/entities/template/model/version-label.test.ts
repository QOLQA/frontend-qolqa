import { describe, expect, it } from "vitest";
import { versionShortLabel } from "./version-label";

describe("versionShortLabel", () => {
	it("uses the purpose prefix before the colon", () => {
		expect(
			versionShortLabel({
				name: "project v1.0",
				purpose: "Normalizada: productos, pedidos y pagos en colecciones separadas.",
			}),
		).toBe("Normalizada");
	});

	it("falls back to the version name when the purpose has no prefix", () => {
		expect(
			versionShortLabel({ name: "project v2.0", purpose: "Embeds the order items." }),
		).toBe("project v2.0");
	});

	it("falls back to the version name when the prefix is a sentence", () => {
		expect(
			versionShortLabel({
				name: "project v2.0",
				purpose: "Each order embeds its items and its customer: one read",
			}),
		).toBe("project v2.0");
	});

	it("ignores a purpose that starts with a colon", () => {
		expect(
			versionShortLabel({ name: "project v1.0", purpose: ": references" }),
		).toBe("project v1.0");
	});
});
