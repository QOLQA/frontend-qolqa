import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { getSubmodelColor } from "@fsd/shared/lib/xyflow";
import type { SolutionPreview } from "../model/solution";
import { SolutionThumbnail } from "./solution-thumbnail";

vi.mock("@fsd/shared/i18n/use-translation", () => ({
	useTranslation: () => ({
		t: (path: string) =>
			({ "other.emptyProject": "Empty project", "other.moreTables": "more tables" })[path] ?? path,
	}),
}));

const preview: SolutionPreview = {
	nodes: [
		{ id: "users", x: 0, y: 0, submodel: 0, cols: 2, nested_rows: 1 },
		{ id: "orders", x: 400, y: 0, submodel: 1, cols: 1, nested_rows: 0 },
	],
	edges: [{ source: "users", target: "orders" }],
	total_nodes: 2,
};

describe("SolutionThumbnail", () => {
	it("draws one table per preview node, labelled with the project name", () => {
		render(<SolutionThumbnail preview={preview} name="Shop" />);

		expect(screen.getByRole("img", { name: "Shop" })).toBeInTheDocument();
		expect(screen.getAllByTestId("thumbnail-table")).toHaveLength(2);
	});

	it("colors each table header with its submodel color, like the canvas", () => {
		render(<SolutionThumbnail preview={preview} name="Shop" />);

		const [users, orders] = screen.getAllByTestId("thumbnail-table");
		expect(users.querySelector(`[fill="${getSubmodelColor(0)}"]`)).not.toBeNull();
		expect(orders.querySelector(`[fill="${getSubmodelColor(1)}"]`)).not.toBeNull();
	});

	it("draws the relationship lines", () => {
		const { container } = render(<SolutionThumbnail preview={preview} name="Shop" />);

		const edgeLayer = container.querySelector("svg > g");
		expect(edgeLayer?.querySelectorAll("line")).toHaveLength(1);
	});

	it("shows an empty state for a project without tables", () => {
		render(<SolutionThumbnail preview={{ nodes: [], edges: [], total_nodes: 0 }} name="Shop" />);

		expect(screen.getByText("Empty project")).toBeInTheDocument();
		expect(screen.queryByRole("img")).toBeNull();
	});

	it("tells how many tables were left out of a capped preview", () => {
		render(<SolutionThumbnail preview={{ ...preview, total_nodes: 14 }} name="Shop" />);

		expect(screen.getByText("+12 more tables")).toBeInTheDocument();
	});

	it("shows no badge when every table is drawn", () => {
		render(<SolutionThumbnail preview={preview} name="Shop" />);

		expect(screen.queryByText(/more tables/)).toBeNull();
	});
});
