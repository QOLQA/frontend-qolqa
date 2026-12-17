import { act, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { TemplateDetail, TemplateListItem } from "@fsd/entities/template";
import { getTranslation } from "@fsd/shared/i18n";
import { en } from "@fsd/shared/i18n/en";
import { CreateFromTemplateModal } from "./create-from-template-modal";

const { mockGetTemplates, mockGetTemplate } = vi.hoisted(() => ({
	mockGetTemplates: vi.fn(),
	mockGetTemplate: vi.fn(),
}));

vi.mock("@fsd/entities/template", async () => ({
	getTemplates: mockGetTemplates,
	getTemplate: mockGetTemplate,
	versionShortLabel: (await import("@fsd/entities/template/model/version-label"))
		.versionShortLabel,
}));

const t = (path: string) => getTranslation(en, path);

/** Expected copy comes from the dictionary, never from a raw English literal. */
const copy = {
	title: t("modals.createFromTemplate.title"),
	subtitle: t("modals.createFromTemplate.subtitle"),
	recommended: t("modals.createFromTemplate.recommended"),
	compares: t("modals.createFromTemplate.compares"),
	showDetail: t("modals.createFromTemplate.showDetail"),
	hideDetail: t("modals.createFromTemplate.hideDetail"),
	create: t("common.create"),
	cancel: t("common.cancel"),
	nameLabel: t("modals.createFromTemplate.nameLabel"),
	namePlaceholder: t("modals.createFromTemplate.namePlaceholder"),
	loading: t("modals.createFromTemplate.loading"),
	templatesLabel: t("modals.createFromTemplate.templatesLabel"),
	empty: t("modals.createFromTemplate.empty"),
	errorTitle: t("modals.createFromTemplate.errorTitle"),
	errorBody: t("modals.createFromTemplate.errorBody"),
	retry: t("modals.createFromTemplate.retry"),
	creating: t("modals.createFromTemplate.creating"),
	createError: t("modals.createFromTemplate.createError"),
	nameTooShort: t("modals.addProject.nameTooShort"),
	detailLoading: t("modals.createFromTemplate.detailLoading"),
	detailErrorTitle: t("modals.createFromTemplate.detailErrorTitle"),
	detailRetry: t("modals.createFromTemplate.detailRetry"),
	opensOnCreate: t("modals.createFromTemplate.opensOnCreate"),
	queriesLabel: t("modals.createFromTemplate.queriesLabel"),
	fields: t("modals.createFromTemplate.fields"),
	schemaAlt: t("modals.createFromTemplate.schemaAlt"),
};

const versionLabel = (count: number) =>
	count === 1
		? t("modals.createFromTemplate.meta.oneVersion")
		: t("modals.createFromTemplate.meta.manyVersions").replace(
				"{count}",
				String(count),
			);

const queryLabel = (count: number) =>
	count === 1
		? t("modals.createFromTemplate.meta.oneQuery")
		: t("modals.createFromTemplate.meta.manyQueries").replace(
				"{count}",
				String(count),
			);

const tableLabel = (count: number) =>
	count === 1
		? t("modals.createFromTemplate.meta.oneTable")
		: t("modals.createFromTemplate.meta.manyTables").replace(
				"{count}",
				String(count),
			);

const separator = t("modals.createFromTemplate.meta.separator");

/** Row meta: "2 versions · 6 queries". */
const templateMeta = (versions: number, queries: number) =>
	`${versionLabel(versions)}${separator}${queryLabel(queries)}`;

/** Detail meta: "2 versions · 5 tables · 2 queries". */
const detailMeta = (versions: number, tables: number, queries: number) =>
	[
		versionLabel(versions),
		tableLabel(tables),
		queryLabel(queries),
	].join(separator);

const schemaAlt = (versionName: string) =>
	copy.schemaAlt.replace("{name}", versionName);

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

const ecommerceDetail: TemplateDetail = {
	slug: "ecommerce",
	name: "E-commerce simple",
	description: "Productos, clientes, pedidos y pagos",
	versions_count: 2,
	queries_count: 2,
	tables_count: 5,
	versions: [
		{
			name: "project v1.0",
			purpose: "Normalized: references between collections",
			tables: [
				{ name: "customers", fields_count: 6 },
				{ name: "orders", fields_count: 5 },
			],
			preview: {
				nodes: [
					{ id: "customers", x: 0, y: 0, submodel: 0, cols: 2, nested_rows: 1 },
					{ id: "orders", x: 400, y: 0, submodel: 1, cols: 1, nested_rows: 0 },
				],
				edges: [{ source: "customers", target: "orders" }],
				total_nodes: 2,
			},
		},
		{
			name: "project v2.0",
			purpose: "Embedded: orders with nested products",
			tables: [{ name: "orders", fields_count: 9 }],
			preview: {
				nodes: [
					{ id: "orders", x: 0, y: 0, submodel: 1, cols: 3, nested_rows: 6 },
				],
				edges: [],
				total_nodes: 1,
			},
		},
	],
	queries: [
		{
			// Multi-line on purpose: the picker labels a query with its first line.
			full_query: "List products by category\nwith their stock",
			collections: ["products"],
		},
		{
			full_query: "Get a customer's orders",
			collections: ["customers", "orders"],
		},
	],
};

const travelAgencyDetail: TemplateDetail = {
	slug: "travel-agency",
	name: "Agencia de turismo",
	description: "Paquetes, reservas y clientes",
	versions_count: 1,
	queries_count: 1,
	tables_count: 3,
	versions: [
		{
			name: "trips v1.0",
			purpose: "Bookings reference packages",
			tables: [{ name: "bookings", fields_count: 7 }],
			preview: {
				nodes: [
					{ id: "bookings", x: 0, y: 0, submodel: 2, cols: 2, nested_rows: 0 },
				],
				edges: [],
				total_nodes: 1,
			},
		},
	],
	queries: [
		{ full_query: "Bookings per package", collections: ["bookings"] },
	],
};

type SubmitHandler = (
	name: string,
	templateSlug: string,
) => Promise<boolean | void>;

type TemplatesResult = { ok: true; data: TemplateListItem[] };
type DetailResult = { ok: true; data: TemplateDetail } | {
	ok: false;
	status: number;
	detail?: string;
};

const deferred = <T,>() => {
	let resolve: (value: T) => void = () => {};
	const promise = new Promise<T>((res) => {
		resolve = res;
	});
	return { promise, resolve };
};

function renderModal(onSubmit: SubmitHandler = async () => {}) {
	const setOpen = vi.fn();
	render(
		<CreateFromTemplateModal open setOpen={setOpen} onSubmit={onSubmit} />,
	);
	return { setOpen };
}

async function selectEcommerce(user: ReturnType<typeof userEvent.setup>) {
	const row = await screen.findByRole("button", { name: /E-commerce simple/ });
	await user.click(row);
	return row;
}

/** Opens the selected template's schemas and queries (collapsed by default). */
async function openDetail(user: ReturnType<typeof userEvent.setup>) {
	await user.click(await screen.findByRole("button", { name: copy.showDetail }));
}

/** Opens the picker with the list loaded and the detail resolved on demand. */
async function renderLoadedPicker(
	onSubmit: SubmitHandler = async () => {},
	user = userEvent.setup(),
) {
	const rendered = renderModal(onSubmit);
	await screen.findByRole("button", { name: /E-commerce simple/ });
	return { ...rendered, user };
}

/** The modal content wrapper: the `<dialog>`'s single element child. */
const dialogContent = () =>
	screen.getByRole("dialog").firstElementChild as HTMLElement;

/**
 * Scroll containers inside the picker. jsdom has no layout, so the overflow
 * class stands in for "this region scrolls".
 */
const scrollRegions = () =>
	Array.from(dialogContent().querySelectorAll<HTMLElement>(".overflow-y-auto"));

beforeEach(() => {
	mockGetTemplates.mockReset();
	mockGetTemplate.mockReset();
	mockGetTemplates.mockResolvedValue({
		ok: true,
		data: [ecommerce, travelAgency],
	});
	mockGetTemplate.mockImplementation(
		async (slug: string): Promise<DetailResult> => ({
			ok: true,
			data: slug === "travel-agency" ? travelAgencyDetail : ecommerceDetail,
		}),
	);
});

describe("CreateFromTemplateModal", () => {
	it("shows the loading state and then the template rows with their counts", async () => {
		const pending = deferred<TemplatesResult>();
		mockGetTemplates.mockReturnValueOnce(pending.promise);

		renderModal();

		expect(screen.getByRole("status")).toHaveTextContent(copy.loading);
		expect(screen.getByRole("dialog")).toHaveAttribute("aria-busy", "true");
		expect(screen.getByLabelText(copy.nameLabel)).toHaveAttribute(
			"placeholder",
			copy.namePlaceholder,
		);
		expect(
			screen.getByRole("button", { name: copy.create }),
		).toBeDisabled();
		expect(screen.queryByText("E-commerce simple")).not.toBeInTheDocument();
		expect(mockGetTemplate).not.toHaveBeenCalled();

		await act(async () => {
			pending.resolve({ ok: true, data: [ecommerce, travelAgency] });
		});

		expect(
			await screen.findByRole("button", { name: /E-commerce simple/ }),
		).toBeInTheDocument();
		expect(screen.getByText(templateMeta(2, 6))).toBeInTheDocument();
		expect(screen.getByText(templateMeta(2, 5))).toBeInTheDocument();
		expect(screen.queryByText(copy.loading)).not.toBeInTheDocument();
		expect(screen.getByText(copy.subtitle)).toBeInTheDocument();
		expect(screen.getByText(copy.templatesLabel)).toBeInTheDocument();
		expect(screen.getByRole("dialog")).not.toHaveAttribute("aria-busy");
	});

	it("shows the list load error, keeps the typed name and reloads templates on retry", async () => {
		mockGetTemplates
			.mockReset()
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

	it("shows the list load error and retries after the templates request rejects", async () => {
		mockGetTemplates
			.mockReset()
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
		mockGetTemplates.mockReset().mockResolvedValueOnce({ ok: true, data: [] });

		renderModal();

		expect(await screen.findByText(copy.empty)).toBeInTheDocument();
		expect(
			screen.getByRole("button", { name: copy.create }),
		).toBeDisabled();
	});

	it("selects the recommended first template, marks it and prefills its name", async () => {
		const user = userEvent.setup();
		renderModal();

		const ecommerceRow = await screen.findByRole("button", {
			name: /E-commerce simple/,
		});
		const travelRow = screen.getByRole("button", {
			name: /Agencia de turismo/,
		});

		expect(within(ecommerceRow).getByText(copy.recommended)).toBeInTheDocument();
		expect(within(travelRow).queryByText(copy.recommended)).not.toBeInTheDocument();
		await waitFor(() => {
			expect(mockGetTemplate).toHaveBeenCalledWith("ecommerce");
		});
		expect(ecommerceRow).toHaveAttribute("aria-pressed", "true");
		expect(travelRow).toHaveAttribute("aria-pressed", "false");
		expect(screen.getByLabelText(copy.nameLabel)).toHaveValue(
			"E-commerce simple",
		);
		expect(
			screen.getByRole("button", { name: copy.create }),
		).toBeEnabled();

		await user.click(travelRow);

		expect(travelRow).toHaveAttribute("aria-pressed", "true");
		expect(ecommerceRow).toHaveAttribute("aria-pressed", "false");
		expect(screen.getByLabelText(copy.nameLabel)).toHaveValue(
			"Agencia de turismo",
		);
	});

	it("keeps a name the user edited when another template is selected", async () => {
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

	it("loads the selected template detail with both versions, tables and queries", async () => {
		const pending = deferred<DetailResult>();
		mockGetTemplate.mockReturnValueOnce(pending.promise);
		const user = userEvent.setup();
		renderModal();

		await selectEcommerce(user);

		expect(mockGetTemplate).toHaveBeenCalledWith("ecommerce");
		expect(screen.getByText(copy.detailLoading)).toBeInTheDocument();
		expect(screen.queryByText("project v1.0")).not.toBeInTheDocument();

		await act(async () => {
			pending.resolve({ ok: true, data: ecommerceDetail });
		});

		// The compare line names both designs by their purpose prefix.
		expect(screen.getByText(copy.compares)).toBeInTheDocument();
		expect(screen.getByText("Normalized")).toBeInTheDocument();
		expect(screen.getByText("Embedded")).toBeInTheDocument();

		await openDetail(user);

		const v1 = screen.getByRole("region", { name: "project v1.0" });
		const v2 = screen.getByRole("region", { name: "project v2.0" });

		expect(screen.queryByText(copy.detailLoading)).not.toBeInTheDocument();
		expect(
			screen.getByText("Normalized: references between collections"),
		).toBeInTheDocument();
		expect(
			screen.getByText("Embedded: orders with nested products"),
		).toBeInTheDocument();
		expect(
			screen.getByText(detailMeta(2, 5, 2)),
		).toBeInTheDocument();

		const v1Tables = within(v1).getAllByRole("listitem");
		expect(v1Tables).toHaveLength(2);
		expect(v1Tables[0]).toHaveTextContent(`customers 6 ${copy.fields}`);
		expect(v1Tables[1]).toHaveTextContent(`orders 5 ${copy.fields}`);
		expect(within(v2).getByRole("listitem")).toHaveTextContent(
			`orders 9 ${copy.fields}`,
		);

		expect(within(v1).getByText(copy.opensOnCreate)).toBeInTheDocument();
		expect(
			within(v2).queryByText(copy.opensOnCreate),
		).not.toBeInTheDocument();

		expect(
			screen.getByRole("img", { name: schemaAlt("project v1.0") }),
		).toBeInTheDocument();
		expect(
			screen.getByRole("img", { name: schemaAlt("project v2.0") }),
		).toBeInTheDocument();

		expect(screen.getByText(copy.queriesLabel)).toBeInTheDocument();
		// Only the first line of a multi-line query labels it.
		expect(
			screen.getByText("List products by category"),
		).toBeInTheDocument();
		expect(screen.queryByText(/with their stock/)).not.toBeInTheDocument();
		expect(screen.getByText("products")).toBeInTheDocument();
		expect(screen.getByText("Get a customer's orders")).toBeInTheDocument();
		expect(screen.getByText("customers · orders")).toBeInTheDocument();
	});

	it("keeps the schemas and queries hidden until the user asks for them", async () => {
		const user = userEvent.setup();
		renderModal();

		const toggle = await screen.findByRole("button", { name: copy.showDetail });
		expect(toggle).toHaveAttribute("aria-expanded", "false");
		expect(
			screen.queryByRole("region", { name: "project v1.0" }),
		).not.toBeInTheDocument();
		expect(screen.queryByText(copy.queriesLabel)).not.toBeInTheDocument();

		await user.click(toggle);

		expect(
			screen.getByRole("region", { name: "project v1.0" }),
		).toBeInTheDocument();
		const hide = screen.getByRole("button", { name: copy.hideDetail });
		expect(hide).toHaveAttribute("aria-expanded", "true");

		await user.click(hide);

		expect(
			screen.queryByRole("region", { name: "project v1.0" }),
		).not.toBeInTheDocument();
	});

	it("collapses the detail again when another template is selected", async () => {
		const user = userEvent.setup();
		renderModal();

		await openDetail(user);
		await screen.findByRole("region", { name: "project v1.0" });

		await user.click(
			screen.getByRole("button", { name: /Agencia de turismo/ }),
		);

		expect(
			await screen.findByRole("button", { name: copy.showDetail }),
		).toBeInTheDocument();
		expect(
			screen.queryByRole("region", { name: "trips v1.0" }),
		).not.toBeInTheDocument();
	});

	it("shows the detail error and retries only the detail request", async () => {
		mockGetTemplate
			.mockReset()
			.mockResolvedValueOnce({ ok: false, status: 404, detail: "missing" })
			.mockResolvedValueOnce({ ok: true, data: ecommerceDetail });
		const user = userEvent.setup();
		renderModal();

		expect(await screen.findByRole("alert")).toHaveTextContent(
			copy.detailErrorTitle,
		);
		expect(
			screen.getByRole("button", { name: copy.create }),
		).toBeEnabled();

		await user.click(screen.getByRole("button", { name: copy.detailRetry }));
		await openDetail(user);

		expect(
			await screen.findByRole("region", { name: "project v1.0" }),
		).toBeInTheDocument();
		expect(screen.queryByText(copy.detailErrorTitle)).not.toBeInTheDocument();
		expect(mockGetTemplate).toHaveBeenCalledTimes(2);
		expect(mockGetTemplate).toHaveBeenLastCalledWith("ecommerce");
		expect(mockGetTemplates).toHaveBeenCalledTimes(1);
	});

	it("retries the detail when the user selects the same template after an error", async () => {
		mockGetTemplate
			.mockReset()
			.mockResolvedValueOnce({ ok: false, status: 500, detail: "boom" })
			.mockResolvedValueOnce({ ok: true, data: ecommerceDetail });
		const user = userEvent.setup();
		renderModal();

		expect(await screen.findByRole("alert")).toHaveTextContent(
			copy.detailErrorTitle,
		);
		await user.click(screen.getByRole("button", { name: /E-commerce simple/ }));

		expect(await screen.findByText("Normalized")).toBeInTheDocument();
		expect(mockGetTemplate).toHaveBeenCalledTimes(2);
	});

	it("shows the detail error when the detail request rejects", async () => {
		mockGetTemplate
			.mockReset()
			.mockRejectedValueOnce(new Error("network down"));
		const user = userEvent.setup();
		renderModal();

		await selectEcommerce(user);

		expect(await screen.findByRole("alert")).toHaveTextContent(
			copy.detailErrorTitle,
		);
		expect(
			screen.getByRole("button", { name: copy.detailRetry }),
		).toBeInTheDocument();
	});

	// Decision: picking A then B quickly must never leave A's detail on screen.
	it("ignores a stale detail response when another template is selected meanwhile", async () => {
		const pendingEcommerce = deferred<DetailResult>();
		const pendingTravel = deferred<DetailResult>();
		mockGetTemplate
			.mockReset()
			.mockReturnValueOnce(pendingEcommerce.promise)
			.mockReturnValueOnce(pendingTravel.promise);
		const user = userEvent.setup();
		renderModal();

		await selectEcommerce(user);
		await user.click(
			screen.getByRole("button", { name: /Agencia de turismo/ }),
		);

		await act(async () => {
			pendingEcommerce.resolve({ ok: true, data: ecommerceDetail });
		});
		expect(screen.queryByText("Normalized")).not.toBeInTheDocument();
		expect(screen.queryByText(copy.showDetail)).not.toBeInTheDocument();

		await act(async () => {
			pendingTravel.resolve({ ok: true, data: travelAgencyDetail });
		});
		await openDetail(user);
		expect(
			screen.getByRole("region", { name: "trips v1.0" }),
		).toBeInTheDocument();
		expect(screen.queryByText("project v1.0")).not.toBeInTheDocument();
		expect(
			screen.queryByText("Normalized: references between collections"),
		).not.toBeInTheDocument();
	});

	// Decision: creating needs only the slug the list already validated, so the
	// modal does not make the user wait for the (heavier) detail request.
	it("keeps Create available while the detail is still loading", async () => {
		const pending = deferred<DetailResult>();
		mockGetTemplate.mockReset().mockReturnValueOnce(pending.promise);
		const onSubmit = vi.fn<SubmitHandler>(async () => {});
		const user = userEvent.setup();
		const { setOpen } = renderModal(onSubmit);

		await selectEcommerce(user);
		expect(screen.getByText(copy.detailLoading)).toBeInTheDocument();

		await user.click(screen.getByRole("button", { name: copy.create }));

		await waitFor(() => {
			expect(onSubmit).toHaveBeenCalledWith("E-commerce simple", "ecommerce");
		});
		expect(setOpen).toHaveBeenCalledWith(false);
	});

	it("submits the current name and the selected template slug", async () => {
		const onSubmit = vi.fn<SubmitHandler>(async () => {});
		const { user, setOpen } = await renderLoadedPicker(onSubmit);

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
		const onSubmit = vi.fn<SubmitHandler>(async () => {});
		const { user } = await renderLoadedPicker(onSubmit);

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
		let resolveSubmit: (result: boolean | void) => void = () => {};
		const onSubmit = vi.fn(
			() =>
				new Promise<boolean | void>((resolve) => {
					resolveSubmit = resolve;
				}),
		);
		const { user } = await renderLoadedPicker(onSubmit);

		await selectEcommerce(user);
		await user.click(screen.getByRole("button", { name: copy.create }));

		await waitFor(() => {
			expect(
				screen.getByRole("button", { name: copy.create }),
			).toBeDisabled();
		});
		expect(screen.getByRole("button", { name: copy.cancel })).toBeDisabled();
		expect(screen.getByText(copy.creating)).toBeInTheDocument();

		await act(async () => {
			resolveSubmit(undefined);
		});
	});

	it("stays open and reports the failure when creation fails", async () => {
		const onSubmit = vi.fn<SubmitHandler>(async () => false);
		const { user, setOpen } = await renderLoadedPicker(onSubmit);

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
		const onSubmit = vi.fn<SubmitHandler>(async () => {
			throw new Error("network down");
		});
		const { user, setOpen } = await renderLoadedPicker(onSubmit);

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
		const onSubmit = vi
			.fn<SubmitHandler>()
			.mockResolvedValueOnce(false)
			.mockResolvedValueOnce(undefined);
		const { user, setOpen } = await renderLoadedPicker(onSubmit);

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

	describe("viewport fit", () => {
		it("caps the dialog at the viewport height and keeps header and footer outside the scroll regions", async () => {
			await renderLoadedPicker();

			expect(dialogContent()).toHaveClass("max-h-[calc(100dvh-2rem)]");

			const regions = scrollRegions();
			expect(regions.length).toBeGreaterThan(0);

			const fixedContent = [
				screen.getByRole("heading", { name: copy.title }),
				screen.getByRole("button", { name: copy.cancel }),
				screen.getByRole("button", { name: copy.create }),
			];
			for (const region of regions) {
				for (const element of fixedContent) {
					expect(region.contains(element)).toBe(false);
				}
			}
		});

		it("keeps the list in one labelled scroll region and opens the detail inside it", async () => {
			const { user } = await renderLoadedPicker();

			await openDetail(user);
			const v1 = await screen.findByRole("region", { name: "project v1.0" });

			const list = screen.getByRole("group", { name: copy.templatesLabel });
			expect(list).toHaveClass("overflow-y-auto");
			// The list already holds focusable rows, so it adds no tab stop of its own.
			expect(list).not.toHaveAttribute("tabindex");
			expect(list.contains(v1)).toBe(true);
			expect(
				within(list).getByRole("button", { name: /E-commerce simple/ }),
			).toHaveAttribute("aria-pressed", "true");
		});

		it("leaves the detail region out of the tab order while its retry button is inside", async () => {
			mockGetTemplate
				.mockReset()
				.mockResolvedValueOnce({ ok: false, status: 500, detail: "boom" });
			const { user } = await renderLoadedPicker();

			await selectEcommerce(user);
			const retry = await screen.findByRole("button", {
				name: copy.detailRetry,
			});
			const region = scrollRegions().find((element) =>
				element.contains(retry),
			);

			expect(region).toBeDefined();
			expect(region).not.toHaveAttribute("tabindex");
		});
	});

	it("clears the create failure when another template is selected", async () => {
		const onSubmit = vi.fn<SubmitHandler>(async () => false);
		const { user } = await renderLoadedPicker(onSubmit);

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
