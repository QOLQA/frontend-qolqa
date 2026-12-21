import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { TemplateListItem } from "@fsd/entities/template";
import { useTourStore } from "../model/tour-store";
import { FirstVisitWelcome } from "./FirstVisitWelcome";

const { mockGetTemplates } = vi.hoisted(() => ({
	mockGetTemplates: vi.fn(),
}));

vi.mock("@fsd/entities/template", () => ({
	getTemplates: mockGetTemplates,
}));

vi.mock("@fsd/shared/i18n/use-translation", () => ({
	useTranslation: () => ({
		t: (key: string) =>
			key === "tour.firstVisit.exampleTitle" ? "Explore: {name}" : key,
	}),
}));

const ecommerce: TemplateListItem = {
	slug: "ecommerce",
	name: "E-commerce simple",
	description: "Productos, clientes, pedidos y pagos",
	versions_count: 2,
	queries_count: 6,
};

const travelAgency: TemplateListItem = {
	slug: "travel-agency",
	name: "Agencia de turismo",
	description: "Paquetes, reservas y clientes",
	versions_count: 2,
	queries_count: 5,
};

const renderWelcome = () => {
	const props = {
		onCreateExampleProject: vi.fn<
			(name: string, slug: string) => Promise<string | null>
		>(),
		onCreatePracticeProject: vi.fn<(name: string) => Promise<string | null>>(),
		onOpenProject: vi.fn<(id: string) => void>(),
		onBrowseTemplates: vi.fn<() => void>(),
	};
	render(<FirstVisitWelcome {...props} />);
	return props;
};

const exploreButton = () =>
	screen.getByRole("button", { name: /tour\.firstVisit\.exampleCta/ });

const tutorialButton = () =>
	screen.getByRole("button", { name: /tour\.firstVisit\.tutorialCta/ });

beforeEach(() => {
	mockGetTemplates.mockReset();
	useTourStore.setState({
		status: "idle",
		track: "full",
		stepIndex: 0,
		projectId: null,
		ctx: {},
		isFullTourOffered: false,
	});
});

afterEach(cleanup);

describe("FirstVisitWelcome", () => {
	it("recommends the first template of the catalogue", async () => {
		mockGetTemplates.mockResolvedValueOnce({
			ok: true,
			data: [ecommerce, travelAgency],
		});
		renderWelcome();

		expect(exploreButton()).toBeDisabled();
		expect(
			await screen.findByRole("heading", { name: "Explore: E-commerce simple" }),
		).toBeInTheDocument();
		expect(exploreButton()).toBeEnabled();
	});

	it("creates the example, starts the short walkthrough and opens the project", async () => {
		mockGetTemplates.mockResolvedValueOnce({ ok: true, data: [ecommerce] });
		const props = renderWelcome();
		props.onCreateExampleProject.mockResolvedValueOnce("sol-example");
		const user = userEvent.setup();

		await screen.findByRole("heading", { name: "Explore: E-commerce simple" });
		await user.click(exploreButton());

		await waitFor(() => {
			expect(props.onOpenProject).toHaveBeenCalledWith("sol-example");
		});
		expect(props.onCreateExampleProject).toHaveBeenCalledWith(
			"E-commerce simple",
			"ecommerce",
		);
		expect(useTourStore.getState()).toMatchObject({
			status: "running",
			track: "example",
			projectId: "sol-example",
		});
	});

	it("reports a failed creation and lets the user try again", async () => {
		mockGetTemplates.mockResolvedValueOnce({ ok: true, data: [ecommerce] });
		const props = renderWelcome();
		props.onCreateExampleProject.mockResolvedValueOnce(null);
		const user = userEvent.setup();

		await screen.findByRole("heading", { name: "Explore: E-commerce simple" });
		await user.click(exploreButton());

		expect(await screen.findByRole("alert")).toHaveTextContent(
			"tour.firstVisit.createError",
		);
		expect(props.onOpenProject).not.toHaveBeenCalled();
		expect(useTourStore.getState().status).toBe("idle");
		expect(exploreButton()).toBeEnabled();
	});

	it("offers only the full tutorial when the templates cannot be loaded", async () => {
		mockGetTemplates.mockResolvedValueOnce({
			ok: false,
			status: 500,
			detail: "boom",
		});
		renderWelcome();

		await waitFor(() => {
			expect(
				screen.queryByRole("button", { name: /tour\.firstVisit\.exampleCta/ }),
			).not.toBeInTheDocument();
		});
		expect(
			screen.queryByRole("button", { name: "tour.firstVisit.moreTemplates" }),
		).not.toBeInTheDocument();
		expect(tutorialButton()).toBeInTheDocument();
	});

	it("hands the template picker to the page", async () => {
		mockGetTemplates.mockResolvedValueOnce({ ok: true, data: [ecommerce] });
		const props = renderWelcome();
		const user = userEvent.setup();

		await user.click(
			await screen.findByRole("button", { name: "tour.firstVisit.moreTemplates" }),
		);

		expect(props.onBrowseTemplates).toHaveBeenCalledOnce();
	});

	it("starts the full tutorial on a new practice project", async () => {
		mockGetTemplates.mockResolvedValueOnce({ ok: true, data: [ecommerce] });
		const props = renderWelcome();
		props.onCreatePracticeProject.mockResolvedValueOnce("sol-practice");
		const user = userEvent.setup();

		await user.click(tutorialButton());

		await waitFor(() => {
			expect(props.onOpenProject).toHaveBeenCalledWith("sol-practice");
		});
		expect(props.onCreatePracticeProject).toHaveBeenCalledWith(
			"tour.ui.practiceProjectName",
		);
		expect(useTourStore.getState()).toMatchObject({
			status: "running",
			track: "full",
			projectId: "sol-practice",
		});
	});

	it("shows the progress only on the button of the tour being created", async () => {
		mockGetTemplates.mockResolvedValueOnce({ ok: true, data: [ecommerce] });
		const props = renderWelcome();
		props.onCreatePracticeProject.mockReturnValueOnce(new Promise(() => {}));
		const user = userEvent.setup();

		await screen.findByRole("heading", { name: "Explore: E-commerce simple" });
		await user.click(tutorialButton());

		expect(
			screen.getByRole("button", { name: /tour\.firstVisit\.tutorialCreating/ }),
		).toBeDisabled();
		expect(exploreButton()).toBeDisabled();
	});
});
