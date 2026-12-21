import { describe, expect, it } from "vitest";
import { foreignKeyFor, routeEdge } from "./canvas-edges";

const box = (left: number, top: number) => ({
	left,
	top,
	width: 100,
	height: 200,
});

describe("foreignKeyFor", () => {
	it("uses the singular collection name", () => {
		expect(foreignKeyFor("orders")).toBe("order_id");
		expect(foreignKeyFor("order_items")).toBe("order_item_id");
	});
});

describe("routeEdge", () => {
	it("joins a node to the one on its right through both rows", () => {
		expect(routeEdge(box(0, 0), box(300, 0), 20, 60)).toEqual({
			path: "M100 20 H200 V60 H300",
			labelX: 200,
			labelY: 40,
		});
	});

	it("goes straight down to a node below", () => {
		expect(routeEdge(box(0, 0), box(0, 300), 20, 60)).toEqual({
			path: "M50 200 V300",
			labelX: 50,
			labelY: 250,
		});
	});
});
