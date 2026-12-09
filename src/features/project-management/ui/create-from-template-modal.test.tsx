import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { TemplateListItem } from "@fsd/entities/template";
import { CreateFromTemplateModal } from "./create-from-template-modal";

const { mockGetTemplates } = vi.hoisted(() => ({
	mockGetTemplates: vi.fn(),
}));

vi.mock("@fsd/entities/template", () => ({
	getTemplates: mockGetTemplates,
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

type SubmitHandler = (
	name: string,
	templateSlug: string,
) => Promise<boolean | void>;

type TemplatesResult = { ok: true; data: TemplateListItem[] };

function renderModal(onSubmit: SubmitHandler = async () => {}) {
	const setOpen = vi.fn();
	render(
		<CreateFromTemplateModal open setOpen={setOpen} onSubmit={onSubmit} />,
	);
	return { setOpen };
}

async function selectEcommerce(user: ReturnType<typeof userEvent.setup>) {
	const card = await screen.findByRole("button", { name: /E-commerce simple/ });
	await user.click(card);
	return card;
}

beforeEach(() => {
	mockGetTemplates.mockReset();
});

describe("CreateFromTemplateModal", () => {
	it("shows the loading state and then the template cards with their counts", async () => {
		let resolveTemplates: (result: TemplatesResult) => void = () => {};
		mockGetTemplates.mockReturnValueOnce(
			new Promise<TemplatesResult>((resolve) => {
				resolveTemplates = resolve;
			}),
		);

		renderModal();

		expect(screen.getByRole("status")).toHaveTextContent(
			"Loading templates...",
		);
		expect(screen.getByRole("dialog")).toHaveAttribute("aria-busy", "true");
		expect(screen.getByLabelText("Project Name:")).toHaveAttribute(
			"placeholder",
			"Choose a template or write a name",
		);
		expect(
			screen.getByText("Select a template to create the project."),
		).toBeInTheDocument();
		expect(screen.getByRole("button", { name: "Create" })).toBeDisabled();
		expect(screen.queryByText("E-commerce simple")).not.toBeInTheDocument();

		await act(async () => {
			resolveTemplates({ ok: true, data: [ecommerce, travelAgency] });
		});

		expect(
			await screen.findByRole("button", { name: /E-commerce simple/ }),
		).toBeInTheDocument();
		expect(screen.getByText("2 versions · 6 queries")).toBeInTheDocument();
		expect(screen.getByText("2 versions · 5 queries")).toBeInTheDocument();
		expect(screen.queryByText("Loading templates...")).not.toBeInTheDocument();
		expect(
			screen.getByText("Each one includes sample versions and queries."),
		).toBeInTheDocument();
		expect(
			screen.getByText(
				"When you create it, the modeling view opens with the template's first version.",
			),
		).toBeInTheDocument();
		expect(screen.getByRole("dialog")).not.toHaveAttribute("aria-busy");
	});

	it("shows the load error, keeps the typed name and reloads templates on retry", async () => {
		mockGetTemplates
			.mockResolvedValueOnce({ ok: false, status: 500, detail: "boom" })
			.mockResolvedValueOnce({ ok: true, data: [ecommerce] });
		const user = userEvent.setup();
		renderModal();

		expect(await screen.findByRole("alert")).toHaveTextContent(
			"We couldn't load the templates.",
		);
		expect(screen.getByText("Check your connection and try again.")).toBeInTheDocument();

		await user.type(screen.getByLabelText("Project Name:"), "Mi tienda");
		await user.click(screen.getByRole("button", { name: "Try again" }));

		expect(
			await screen.findByRole("button", { name: /E-commerce simple/ }),
		).toBeInTheDocument();
		expect(mockGetTemplates).toHaveBeenCalledTimes(2);
		expect(screen.getByLabelText("Project Name:")).toHaveValue("Mi tienda");
	});

	it("shows the empty state when the backend has no templates", async () => {
		mockGetTemplates.mockResolvedValueOnce({ ok: true, data: [] });

		renderModal();

		expect(
			await screen.findByText("No templates available yet."),
		).toBeInTheDocument();
		expect(screen.getByRole("button", { name: "Create" })).toBeDisabled();
	});

	it("keeps Create disabled until a template is selected and prefills its name", async () => {
		mockGetTemplates.mockResolvedValueOnce({
			ok: true,
			data: [ecommerce, travelAgency],
		});
		const user = userEvent.setup();
		renderModal();

		const ecommerceCard = await screen.findByRole("button", {
			name: /E-commerce simple/,
		});
		const travelCard = screen.getByRole("button", {
			name: /Agencia de turismo/,
		});
		expect(screen.getByRole("button", { name: "Create" })).toBeDisabled();

		await user.click(ecommerceCard);

		expect(ecommerceCard).toHaveAttribute("aria-pressed", "true");
		expect(travelCard).toHaveAttribute("aria-pressed", "false");
		expect(screen.getByLabelText("Project Name:")).toHaveValue(
			"E-commerce simple",
		);
		expect(screen.getByRole("button", { name: "Create" })).toBeEnabled();

		await user.click(travelCard);

		expect(travelCard).toHaveAttribute("aria-pressed", "true");
		expect(ecommerceCard).toHaveAttribute("aria-pressed", "false");
		expect(screen.getByLabelText("Project Name:")).toHaveValue(
			"Agencia de turismo",
		);
	});

	it("keeps a name the user edited when another template is selected", async () => {
		mockGetTemplates.mockResolvedValueOnce({
			ok: true,
			data: [ecommerce, travelAgency],
		});
		const user = userEvent.setup();
		renderModal();

		await selectEcommerce(user);
		const nameInput = screen.getByLabelText("Project Name:");
		await user.clear(nameInput);
		await user.type(nameInput, "Mi tienda");

		await user.click(
			screen.getByRole("button", { name: /Agencia de turismo/ }),
		);

		expect(nameInput).toHaveValue("Mi tienda");
	});

	it("submits the current name and the selected template slug", async () => {
		mockGetTemplates.mockResolvedValueOnce({ ok: true, data: [ecommerce] });
		const onSubmit = vi.fn<SubmitHandler>(async () => {});
		const user = userEvent.setup();
		const { setOpen } = renderModal(onSubmit);

		await selectEcommerce(user);
		const nameInput = screen.getByLabelText("Project Name:");
		await user.clear(nameInput);
		await user.type(nameInput, "Mi tienda");
		await user.click(screen.getByRole("button", { name: "Create" }));

		await waitFor(() => {
			expect(onSubmit).toHaveBeenCalledWith("Mi tienda", "ecommerce");
		});
		expect(setOpen).toHaveBeenCalledWith(false);
	});

	it("shows the name validation error and does not submit a short name", async () => {
		mockGetTemplates.mockResolvedValueOnce({ ok: true, data: [ecommerce] });
		const onSubmit = vi.fn<SubmitHandler>(async () => {});
		const user = userEvent.setup();
		renderModal(onSubmit);

		await selectEcommerce(user);
		const nameInput = screen.getByLabelText("Project Name:");
		await user.clear(nameInput);
		await user.type(nameInput, "abc");
		await user.click(screen.getByRole("button", { name: "Create" }));

		expect(
			await screen.findByText("Name must be at least 4 characters long."),
		).toBeInTheDocument();
		expect(onSubmit).not.toHaveBeenCalled();
		expect(screen.getByRole("dialog")).toBeInTheDocument();
	});

	it("disables both actions and shows the creating state while submitting", async () => {
		mockGetTemplates.mockResolvedValueOnce({ ok: true, data: [ecommerce] });
		let resolveSubmit: (result: boolean | void) => void = () => {};
		const onSubmit = vi.fn(
			() =>
				new Promise<boolean | void>((resolve) => {
					resolveSubmit = resolve;
				}),
		);
		const user = userEvent.setup();
		renderModal(onSubmit);

		await selectEcommerce(user);
		await user.click(screen.getByRole("button", { name: "Create" }));

		await waitFor(() => {
			expect(screen.getByRole("button", { name: "Create" })).toBeDisabled();
		});
		expect(screen.getByRole("button", { name: "Cancel" })).toBeDisabled();
		expect(screen.getByRole("status")).toHaveTextContent(
			"Creating project...",
		);
		expect(
			screen.getByText(
				"The modeling view opens with the template's first version.",
			),
		).toBeInTheDocument();

		await act(async () => {
			resolveSubmit(undefined);
		});
	});

	it("stays open and reports the failure when creation fails", async () => {
		mockGetTemplates.mockResolvedValueOnce({ ok: true, data: [ecommerce] });
		const onSubmit = vi.fn<SubmitHandler>(async () => false);
		const user = userEvent.setup();
		const { setOpen } = renderModal(onSubmit);

		await selectEcommerce(user);
		await user.click(screen.getByRole("button", { name: "Create" }));

		expect(await screen.findByRole("alert")).toHaveTextContent(
			"We couldn't create the project. Please try again.",
		);
		expect(onSubmit).toHaveBeenCalledWith("E-commerce simple", "ecommerce");
		expect(setOpen).not.toHaveBeenCalledWith(false);
		expect(screen.getByRole("button", { name: "Create" })).toBeEnabled();
	});
});
