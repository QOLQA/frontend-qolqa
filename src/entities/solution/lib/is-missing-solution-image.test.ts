import { describe, expect, it } from "vitest";
import { isMissingSolutionImage } from "./is-missing-solution-image";

const CLOUDINARY_URL =
	"https://res.cloudinary.com/demo/image/upload/v1730000000/project.png";

describe("isMissingSolutionImage", () => {
	it("considera missing una cadena vacía", () => {
		expect(isMissingSolutionImage("")).toBe(true);
	});

	it("considera missing una cadena solo con espacios", () => {
		expect(isMissingSolutionImage("   ")).toBe(true);
	});

	it("considera missing undefined y null", () => {
		expect(isMissingSolutionImage(undefined)).toBe(true);
		expect(isMissingSolutionImage(null)).toBe(true);
	});

	it("considera missing el placeholder legacy http://unknown.es", () => {
		expect(isMissingSolutionImage("http://unknown.es")).toBe(true);
	});

	it("considera missing cualquier URL cuyo host sea unknown.es", () => {
		expect(isMissingSolutionImage("https://unknown.es/imagen.png")).toBe(true);
	});

	it("mantiene una URL real de Cloudinary", () => {
		expect(isMissingSolutionImage(CLOUDINARY_URL)).toBe(false);
	});

	it("mantiene una URL real aunque venga con espacios alrededor", () => {
		expect(isMissingSolutionImage(`  ${CLOUDINARY_URL}  `)).toBe(false);
	});

	it("no confunde un host que solo contiene unknown.es", () => {
		expect(isMissingSolutionImage("https://unknown.es.cdn.test/a.png")).toBe(
			false,
		);
	});
});
