import { createElement } from "react";
import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import type { ImageProps } from "next/image";
import type { SolutionPreview } from "../model/solution";
import { SolutionCard } from "./solution-card";

// `next/image` se mockea para observar qué src recibe el optimizador: un `<img>` plano
// con el src original. Así el test falla si el placeholder legacy llega al optimizador.
vi.mock("next/image", () => ({
	default: ({ src, alt, className }: ImageProps) =>
		createElement("img", { src: src as string, alt, className }),
}));

vi.mock("@fsd/shared/i18n/use-translation", () => ({
	useTranslation: () => ({
		t: (path: string) => {
			const translations: Record<string, string> = {
				"common.edit": "Edit",
				"common.delete": "Delete",
				"other.lastEdited": "Last edited:",
				"other.noImage": "No image",
				"other.emptyProject": "Empty project",
			};
			return translations[path] ?? path;
		},
	}),
}));

const CLOUDINARY_URL =
	"https://res.cloudinary.com/demo/image/upload/v1730000000/project.png";

function renderSolutionCard(srcImg: string, preview?: SolutionPreview | null) {
	return render(
		<SolutionCard
			_id="solution-1"
			name="Capibara DB"
			src_img={srcImg}
			preview={preview}
			last_updated_at="2024-01-01T00:00:00.000Z"
			onRequestDelete={vi.fn()}
			onRequestEdit={vi.fn()}
			onOpen={vi.fn()}
		/>,
	);
}

describe("SolutionCard project image", () => {
	it("muestra el placeholder local cuando la imagen es el legacy http://unknown.es", () => {
		renderSolutionCard("http://unknown.es");

		expect(screen.getByText("No image")).toBeInTheDocument();
		expect(screen.queryByRole("img", { name: "Project thumbnail" })).toBeNull();
	});

	it("muestra el placeholder local cuando src_img viene vacío", () => {
		renderSolutionCard("");

		expect(screen.getByText("No image")).toBeInTheDocument();
		expect(screen.queryByRole("img", { name: "Project thumbnail" })).toBeNull();
	});

	it("muestra la imagen real cuando src_img es una URL de Cloudinary", () => {
		renderSolutionCard(CLOUDINARY_URL);

		expect(
			screen.getByRole("img", { name: "Project thumbnail" }),
		).toHaveAttribute("src", CLOUDINARY_URL);
		expect(screen.queryByText("No image")).toBeNull();
	});
});

describe("SolutionCard diagram thumbnail", () => {
	const preview: SolutionPreview = {
		nodes: [{ id: "users", x: 0, y: 0, submodel: 0, cols: 2, nested_rows: 0 }],
		edges: [],
		total_nodes: 1,
	};

	it("dibuja la miniatura del diagrama cuando hay preview, aunque haya src_img", () => {
		renderSolutionCard(CLOUDINARY_URL, preview);

		expect(screen.getByRole("img", { name: "Capibara DB" })).toBeInTheDocument();
		expect(screen.queryByRole("img", { name: "Project thumbnail" })).toBeNull();
	});

	it("muestra el estado vacío cuando el proyecto guardado no tiene tablas", () => {
		renderSolutionCard("", { nodes: [], edges: [], total_nodes: 0 });

		expect(screen.getByText("Empty project")).toBeInTheDocument();
	});

	it("vuelve a la imagen o placeholder cuando preview es null", () => {
		renderSolutionCard("", null);

		expect(screen.getByText("No image")).toBeInTheDocument();
	});
});
