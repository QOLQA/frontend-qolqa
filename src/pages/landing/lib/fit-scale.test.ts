import { describe, expect, it } from "vitest";
import { computeFit } from "./fit-scale";

describe("computeFit", () => {
	it("contains wide content and centers it vertically", () => {
		const fit = computeFit(
			{ width: 400, height: 400 },
			{ width: 800, height: 400 },
			"contain",
		);
		expect(fit).toEqual({ scale: 0.5, x: 0, y: 100 });
	});

	it("keeps the padding on every side when containing", () => {
		const fit = computeFit(
			{ width: 120, height: 120 },
			{ width: 100, height: 100 },
			"contain",
			10,
		);
		expect(fit).toEqual({ scale: 1, x: 10, y: 10 });
	});

	it("fills the width and ignores the container height", () => {
		const fit = computeFit(
			{ width: 640, height: 0 },
			{ width: 1280, height: 900 },
			"width",
		);
		expect(fit).toEqual({ scale: 0.5, x: 0, y: 0 });
	});

	it("does not scale content that has no size yet", () => {
		const fit = computeFit(
			{ width: 640, height: 480 },
			{ width: 0, height: 0 },
			"contain",
		);
		expect(fit).toEqual({ scale: 1, x: 0, y: 0 });
	});
});
