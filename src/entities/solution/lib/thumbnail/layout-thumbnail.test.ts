import { describe, expect, it } from "vitest";
import type { SolutionPreview, SolutionPreviewNode } from "../../model/solution";
import { HEADER_HEIGHT, ROW_HEIGHT, TABLE_WIDTH, layoutThumbnail } from "./layout-thumbnail";

const node = (overrides: Partial<SolutionPreviewNode> & { id: string }): SolutionPreviewNode => ({
	x: 0,
	y: 0,
	submodel: 0,
	cols: 1,
	nested_rows: 0,
	...overrides,
});

const preview = (nodes: SolutionPreviewNode[], extra: Partial<SolutionPreview> = {}): SolutionPreview => ({
	nodes,
	edges: [],
	total_nodes: nodes.length,
	...extra,
});

describe("layoutThumbnail", () => {
	it("returns null for a project without tables", () => {
		expect(layoutThumbnail(preview([]))).toBeNull();
	});

	it("sizes each table by its columns plus nested rows", () => {
		const layout = layoutThumbnail(preview([node({ id: "users", cols: 3, nested_rows: 2 })]));

		expect(layout?.tables[0]).toMatchObject({
			id: "users",
			width: TABLE_WIDTH,
			height: HEADER_HEIGHT + 5 * ROW_HEIGHT,
		});
	});

	it("gives a table without columns room for one row", () => {
		const layout = layoutThumbnail(preview([node({ id: "empty", cols: 0 })]));

		expect(layout?.tables[0].height).toBe(HEADER_HEIGHT + ROW_HEIGHT);
	});

	it("fits every table inside the viewBox", () => {
		const layout = layoutThumbnail(
			preview([node({ id: "a", x: -100, y: 50 }), node({ id: "b", x: 600, y: 400, cols: 4 })]),
		);
		if (!layout) throw new Error("expected a layout");
		const { viewBox, tables } = layout;

		for (const table of tables) {
			expect(table.x).toBeGreaterThan(viewBox.x);
			expect(table.y).toBeGreaterThan(viewBox.y);
			expect(table.x + table.width).toBeLessThan(viewBox.x + viewBox.width);
			expect(table.y + table.height).toBeLessThan(viewBox.y + viewBox.height);
		}
	});

	it("draws edges between table centers and skips unknown tables", () => {
		const layout = layoutThumbnail(
			preview([node({ id: "a", x: 0, y: 0 }), node({ id: "b", x: 400, y: 0 })], {
				edges: [
					{ source: "a", target: "b" },
					{ source: "a", target: "ghost" },
				],
			}),
		);

		const center = HEADER_HEIGHT / 2 + ROW_HEIGHT / 2;
		expect(layout?.edges).toEqual([
			{ x1: TABLE_WIDTH / 2, y1: center, x2: 400 + TABLE_WIDTH / 2, y2: center },
		]);
	});

	it("draws one separator between consecutive rows on a small diagram", () => {
		const layout = layoutThumbnail(preview([node({ id: "a", cols: 3 })]));

		expect(layout?.tables[0].rowLines).toEqual([
			HEADER_HEIGHT + ROW_HEIGHT,
			HEADER_HEIGHT + 2 * ROW_HEIGHT,
		]);
	});

	it("caps the separators of a very long table", () => {
		const layout = layoutThumbnail(preview([node({ id: "a", cols: 60 })]));

		expect(layout?.tables[0].rowLines.length).toBeLessThanOrEqual(12);
	});

	it("hides rows when the diagram is so wide that they would be under 3px", () => {
		const layout = layoutThumbnail(
			preview([node({ id: "a", x: 0, cols: 3 }), node({ id: "b", x: 20_000, cols: 3 })]),
		);

		expect(layout?.tables.every((table) => table.rowLines.length === 0)).toBe(true);
	});

	it("reports how many tables the backend left out", () => {
		const layout = layoutThumbnail(preview([node({ id: "a" })], { total_nodes: 13 }));

		expect(layout?.hiddenTables).toBe(12);
	});
});
