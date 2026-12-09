import { afterEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { hydrateRoot } from "react-dom/client";
import { Modal } from "./modal";

vi.mock("@fsd/shared/i18n/use-translation", () => ({
	useTranslation: () => ({ t: (key: string) => key }),
}));

afterEach(cleanup);

describe("Modal", () => {
	it.each([false, true])("omits the portal during server rendering with open=%s", (open) => {
		expect(renderToString(
			<Modal title="New collection" open={open} setOpen={vi.fn()}>
				Collection name
			</Modal>,
		)).toBe("");
	});

	it("hydrates server markup and opens an initially open modal", async () => {
		const modal = (
			<Modal title="New collection" open setOpen={vi.fn()}>
				Collection name
			</Modal>
		);
		const container = document.createElement("div");
		container.innerHTML = renderToString(modal);
		document.body.appendChild(container);
		const onRecoverableError = vi.fn();
		const root = hydrateRoot(container, modal, { onRecoverableError });
		try {
			await act(async () => {});
			expect(screen.getByRole("dialog")).toHaveTextContent("Collection name");
			expect(screen.getByRole("dialog").parentElement).toBe(document.body);
			expect(onRecoverableError).not.toHaveBeenCalled();
		} finally {
			await act(async () => root.unmount());
			container.remove();
		}
	});

	it("opens and closes while preserving the mounted input", () => {
		const modal = (open: boolean) => (
			<Modal title="New collection" open={open} setOpen={vi.fn()}>
				<input aria-label="Collection name" defaultValue="Customers" />
			</Modal>
		);
		const { rerender } = render(modal(false));
		expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
		rerender(modal(true));
		expect(screen.getByRole("dialog")).toBeInTheDocument();
		const input = screen.getByLabelText("Collection name");
		rerender(modal(false));
		expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
		rerender(modal(true));
		expect(screen.getByLabelText("Collection name")).toBe(input);
	});

	describe("action availability", () => {
		const renderModal = ({
			submitDisabled,
			isSubmitting,
			isBusy,
			onSubmit,
		}: {
			submitDisabled?: boolean;
			isSubmitting?: boolean;
			isBusy?: boolean;
			onSubmit?: () => void | boolean | Promise<void | boolean>;
		} = {}) => {
			const setOpen = vi.fn();
			render(
				<Modal
					title="New collection"
					open
					setOpen={setOpen}
					onSubmit={onSubmit}
					submitDisabled={submitDisabled}
					isSubmitting={isSubmitting}
					isBusy={isBusy}
				>
					<input aria-label="name" />
				</Modal>,
			);
			return {
				create: screen.getByRole("button", { name: "common.create" }),
				cancel: screen.getByRole("button", { name: "common.cancel" }),
				setOpen,
			};
		};

		it("keeps both actions enabled by default", () => {
			const { create, cancel } = renderModal();
			expect(create).toBeEnabled();
			expect(cancel).toBeEnabled();
		});

		it("disables only the primary action when submitDisabled is set", () => {
			const { create, cancel } = renderModal({ submitDisabled: true });
			expect(create).toBeDisabled();
			expect(cancel).toBeEnabled();
		});

		it("does not submit from Enter while submitDisabled is set", () => {
			const onSubmit = vi.fn();
			renderModal({ submitDisabled: true, onSubmit });

			fireEvent.keyDown(screen.getByLabelText("name"), { key: "Enter" });

			expect(onSubmit).not.toHaveBeenCalled();
		});

		it("marks the dialog busy without disabling actions when isBusy is set", () => {
			const { create, cancel } = renderModal({ isBusy: true });
			expect(screen.getByRole("dialog")).toHaveAttribute("aria-busy", "true");
			expect(create).toBeEnabled();
			expect(cancel).toBeEnabled();
		});

		it("still disables both actions and marks the dialog busy while submitting", () => {
			const { create, cancel } = renderModal({ isSubmitting: true });
			expect(create).toBeDisabled();
			expect(cancel).toBeDisabled();
			expect(screen.getByRole("dialog")).toHaveAttribute("aria-busy", "true");
		});
	});

	describe("content wrapper", () => {
		const renderModal = (bodyClassName?: string) => {
			render(
				<Modal
					title="New collection"
					open
					setOpen={vi.fn()}
					bodyClassName={bodyClassName}
				>
					<input aria-label="name" />
				</Modal>,
			);
			return screen.getByLabelText("name").parentElement;
		};

		it("keeps the default content padding when no bodyClassName is given", () => {
			const body = renderModal();
			expect(body).toHaveClass("pt-4", "pb-4");
			expect(body?.className).not.toMatch(/overflow|min-h/);
		});

		it("adds bodyClassName to the content wrapper and keeps the default padding", () => {
			const body = renderModal("min-h-0 overflow-y-auto");
			expect(body).toHaveClass("pt-4", "pb-4", "min-h-0", "overflow-y-auto");
		});
	});

	describe("Enter key", () => {
		const renderWithField = (field: "input" | "textarea") => {
			const onSubmit = vi.fn();
			render(
				<Modal title="New collection" open setOpen={vi.fn()} onSubmit={onSubmit}>
					{field === "input" ? <input aria-label="name" /> : <textarea aria-label="name" />}
				</Modal>,
			);
			return { onSubmit, field: screen.getByLabelText("name") };
		};

		it("submits from a text input", () => {
			const { onSubmit, field } = renderWithField("input");
			fireEvent.keyDown(field, { key: "Enter" });
			expect(onSubmit).toHaveBeenCalledTimes(1);
		});

		it("keeps Shift+Enter as a new line in textareas", () => {
			const { onSubmit, field } = renderWithField("textarea");
			fireEvent.keyDown(field, { key: "Enter", shiftKey: true });
			expect(onSubmit).not.toHaveBeenCalled();
		});

		it("ignores Enter already handled by the field", () => {
			const onSubmit = vi.fn();
			render(
				<Modal title="New collection" open setOpen={vi.fn()} onSubmit={onSubmit}>
					<input aria-label="name" onKeyDown={(event) => event.preventDefault()} />
				</Modal>,
			);
			fireEvent.keyDown(screen.getByLabelText("name"), { key: "Enter" });
			expect(onSubmit).not.toHaveBeenCalled();
		});
	});
});
