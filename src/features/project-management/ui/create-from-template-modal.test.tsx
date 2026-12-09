import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { TemplateListItem } from "@fsd/entities/template";
import { getTranslation } from "@fsd/shared/i18n";
import { en } from "@fsd/shared/i18n/en";
import { CreateFromTemplateModal } from "./create-from-template-modal";

const { mockGetTemplates } = vi.hoisted(() => ({
	mockGetTemplates: vi.fn(),
}));

vi.mock("@fsd/entities/template", () => ({
	getTemplates: mockGetTemplates,
}));

const t = (path: string) => getTranslation(en, path);

/** Expected copy comes from the dictionary, never from a raw English literal. */
const copy = {
	create: t("common.create"),
	cancel: t("common.cancel"),
	nameLabel: t("modals.createFromTemplate.nameLabel"),
	namePlaceholder: t("modals.createFromTemplate.namePlaceholder"),
	loading: t("modals.createFromTemplate.loading"),
	loadingNote: t("modals.createFromTemplate.loadingNote"),
	templatesHint: t("modals.createFromTemplate.templatesHint"),
	empty: t("modals.createFromTemplate.empty"),
	errorTitle: t("modals.createFromTemplate.errorTitle"),
	errorBody: t("modals.createFromTemplate.errorBody"),
	retry: t("modals.createFromTemplate.retry"),
	creating: t("modals.createFromTemplate.creating"),
	creatingNote: t("modals.createFromTemplate.creatingNote"),
	readyNote: t("modals.createFromTemplate.readyNote"),
	createError: t("modals.createFromTemplate.createError"),
	nameTooShort: t("modals.addProject.nameTooShort"),
};

const templateMeta = (versions: number, queries: number) => {
	const versionsLabel =
		versions === 1
			? t("modals.createFromTemplate.meta.oneVersion")
			: t("modals.createFromTemplate.meta.manyVersions").replace(
					"{count}",
					String(versions),
				);
	const queriesLabel =
		queries === 1
			? t("modals.createFromTemplate.meta.oneQuery")
			: t("modals.createFromTemplate.meta.manyQueries").replace(
					"{count}",
					String(queries),
				);

	return `${versionsLabel}${t("modals.createFromTemplate.meta.separator")}${queriesLabel}`;
};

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

		expect(screen.getByRole("status")).toHaveTextContent(copy.loading);
		expect(screen.getByRole("dialog")).toHaveAttribute("aria-busy", "true");
		expect(screen.getByLabelText(copy.nameLabel)).toHaveAttribute(
			"placeholder",
			copy.namePlaceholder,
		);
		expect(screen.getByText(copy.loadingNote)).toBeInTheDocument();
		expect(
			screen.getByRole("button", { name: copy.create }),
		).toBeDisabled();
		expect(screen.queryByText("E-commerce simple")).not.toBeInTheDocument();

		await act(async () => {
			resolveTemplates({ ok: true, data: [ecommerce, travelAgency] });
		});

		expect(
			await screen.findByRole("button", { name: /E-commerce simple/ }),
		).toBeInTheDocument();
		expect(screen.getByText(templateMeta(2, 6))).toBeInTheDocument();
		expect(screen.getByText(templateMeta(2, 5))).toBeInTheDocument();
		expect(screen.queryByText(copy.loading)).not.toBeInTheDocument();
		expect(screen.getByText(copy.templatesHint)).toBeInTheDocument();
		expect(screen.getByText(copy.readyNote)).toBeInTheDocument();
		expect(screen.getByRole("dialog")).not.toHaveAttribute("aria-busy");
	});

	it("shows the load error, keeps the typed name and reloads templates on retry", async () => {
		mockGetTemplates
			.mockResolvedValueOnce({ ok: false, status: 500, detail: "boom" })
			.mockResolvedValueOnce({ ok: true, data: [ecommerce] });
		const user = userEvent.setup();
		renderModal();

		expect(await screen.findByRole("alert")).toHaveTextContent(
			copy.errorTitle,
		);
		expect(screen.getByText(copy.errorBody)).toBeInTheDocument();

		await user.type(screen.getByLabelText(copy.nameLabel), "Mi tienda");
		await user.click(screen.getByRole("button", { name: copy.retry }));

		expect(
			await screen.findByRole("button", { name: /E-commerce simple/ }),
		).toBeInTheDocument();
		expect(mockGetTemplates).toHaveBeenCalledTimes(2);
		expect(screen.getByLabelText(copy.nameLabel)).toHaveValue("Mi tienda");
	});

	it("shows the load error and retries after the template request rejects", async () => {
		mockGetTemplates
			.mockRejectedValueOnce(new Error("network down"))
			.mockResolvedValueOnce({ ok: true, data: [ecommerce] });
		const user = userEvent.setup();
		renderModal();

		expect(await screen.findByRole("alert")).toHaveTextContent(
			copy.errorTitle,
		);
		await user.click(screen.getByRole("button", { name: copy.retry }));

		expect(
			await screen.findByRole("button", { name: /E-commerce simple/ }),
		).toBeInTheDocument();
		expect(mockGetTemplates).toHaveBeenCalledTimes(2);
	});

	it("shows the empty state when the backend has no templates", async () => {
		mockGetTemplates.mockResolvedValueOnce({ ok: true, data: [] });

		renderModal();

		expect(await screen.findByText(copy.empty)).toBeInTheDocument();
		expect(
			screen.getByRole("button", { name: copy.create }),
		).toBeDisabled();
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
		expect(
			screen.getByRole("button", { name: copy.create }),
		).toBeDisabled();

		await user.click(ecommerceCard);

		expect(ecommerceCard).toHaveAttribute("aria-pressed", "true");
		expect(travelCard).toHaveAttribute("aria-pressed", "false");
		expect(screen.getByLabelText(copy.nameLabel)).toHaveValue(
			"E-commerce simple",
		);
		expect(
			screen.getByRole("button", { name: copy.create }),
		).toBeEnabled();

		await user.click(travelCard);

		expect(travelCard).toHaveAttribute("aria-pressed", "true");
		expect(ecommerceCard).toHaveAttribute("aria-pressed", "false");
		expect(screen.getByLabelText(copy.nameLabel)).toHaveValue(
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
		const nameInput = screen.getByLabelText(copy.nameLabel);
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
		const nameInput = screen.getByLabelText(copy.nameLabel);
		await user.clear(nameInput);
		await user.type(nameInput, "Mi tienda");
		await user.click(screen.getByRole("button", { name: copy.create }));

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
		const nameInput = screen.getByLabelText(copy.nameLabel);
		await user.clear(nameInput);
		await user.type(nameInput, "abc");
		await user.click(screen.getByRole("button", { name: copy.create }));

		expect(await screen.findByText(copy.nameTooShort)).toBeInTheDocument();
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
		await user.click(screen.getByRole("button", { name: copy.create }));

		await waitFor(() => {
			expect(
				screen.getByRole("button", { name: copy.create }),
			).toBeDisabled();
		});
		expect(screen.getByRole("button", { name: copy.cancel })).toBeDisabled();
		expect(screen.getByRole("status")).toHaveTextContent(copy.creating);
		expect(screen.getByText(copy.creatingNote)).toBeInTheDocument();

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
		await user.click(screen.getByRole("button", { name: copy.create }));

		expect(await screen.findByRole("alert")).toHaveTextContent(
			copy.createError,
		);
		expect(onSubmit).toHaveBeenCalledWith("E-commerce simple", "ecommerce");
		expect(setOpen).not.toHaveBeenCalledWith(false);
		expect(
			screen.getByRole("button", { name: copy.create }),
		).toBeEnabled();
	});

	it("stays open and reports the failure when the create request rejects", async () => {
		mockGetTemplates.mockResolvedValueOnce({ ok: true, data: [ecommerce] });
		const onSubmit = vi.fn<SubmitHandler>(async () => {
			throw new Error("network down");
		});
		const user = userEvent.setup();
		const { setOpen } = renderModal(onSubmit);

		await selectEcommerce(user);
		await user.click(screen.getByRole("button", { name: copy.create }));

		expect(await screen.findByRole("alert")).toHaveTextContent(
			copy.createError,
		);
		expect(setOpen).not.toHaveBeenCalledWith(false);
		expect(
			screen.getByRole("button", { name: copy.create }),
		).toBeEnabled();
		expect(screen.getByRole("button", { name: copy.cancel })).toBeEnabled();
	});

	it("allows resubmitting the same selection after a failure and clears the alert on success", async () => {
		mockGetTemplates.mockResolvedValueOnce({ ok: true, data: [ecommerce] });
		const onSubmit = vi
			.fn<SubmitHandler>()
			.mockResolvedValueOnce(false)
			.mockResolvedValueOnce(undefined);
		const user = userEvent.setup();
		const { setOpen } = renderModal(onSubmit);

		await selectEcommerce(user);
		await user.click(screen.getByRole("button", { name: copy.create }));
		expect(await screen.findByRole("alert")).toHaveTextContent(
			copy.createError,
		);

		await user.click(screen.getByRole("button", { name: copy.create }));

		await waitFor(() => {
			expect(onSubmit).toHaveBeenCalledTimes(2);
		});
		expect(onSubmit).toHaveBeenLastCalledWith(
			"E-commerce simple",
			"ecommerce",
		);
		await waitFor(() => {
			expect(screen.queryByRole("alert")).not.toBeInTheDocument();
		});
		expect(setOpen).toHaveBeenCalledWith(false);
	});

	it("clears the create failure when another template is selected", async () => {
		mockGetTemplates.mockResolvedValueOnce({
			ok: true,
			data: [ecommerce, travelAgency],
		});
		const onSubmit = vi.fn<SubmitHandler>(async () => false);
		const user = userEvent.setup();
		renderModal(onSubmit);

		await selectEcommerce(user);
		await user.click(screen.getByRole("button", { name: copy.create }));
		expect(await screen.findByRole("alert")).toHaveTextContent(
			copy.createError,
		);

		await user.click(
			screen.getByRole("button", { name: /Agencia de turismo/ }),
		);

		expect(screen.queryByRole("alert")).not.toBeInTheDocument();
		expect(
			screen.getByRole("button", { name: copy.create }),
		).toBeEnabled();
	});
});
