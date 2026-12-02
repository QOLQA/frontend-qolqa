import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ModalDocument } from "./ModalDocument";

const NAME_REQUIRED = "Name is required.";

/** The modal is controlled by `open`, and a caller may keep it mounted between opens. */
function DocumentsCanvas() {
	const [open, setOpen] = useState(false);
	const [documents, setDocuments] = useState<string[]>([]);

	return (
		<>
			<button type="button" onClick={() => setOpen(true)}>
				New document
			</button>
			<ul aria-label="documents">
				{documents.map((document) => (
					<li key={document}>{document}</li>
				))}
			</ul>
			<ModalDocument
				open={open}
				setOpen={setOpen}
				onSubmit={(name) => setDocuments((current) => [...current, name])}
			/>
		</>
	);
}

async function openModal() {
	const user = userEvent.setup();
	await user.click(screen.getByRole("button", { name: "New document" }));
	expect(screen.getByRole("dialog")).toBeInTheDocument();
	return user;
}

async function submitName(name: string) {
	if (name) {
		await userEvent.type(screen.getByLabelText("Name"), name);
	}
	await userEvent.click(screen.getByRole("button", { name: "Create" }));
}

describe("ModalDocument", () => {
	it("creates a document from a valid name and shows no validation error", async () => {
		render(<DocumentsCanvas />);

		await openModal();
		await submitName("invoices");

		expect(await screen.findByRole("listitem")).toHaveTextContent("invoices");
		expect(screen.queryByText(NAME_REQUIRED)).not.toBeInTheDocument();
	});

	it("rejects an empty name without creating a document", async () => {
		const onSubmit = vi.fn();
		render(<ModalDocument open setOpen={vi.fn()} onSubmit={onSubmit} />);

		await submitName("");

		expect(onSubmit).not.toHaveBeenCalled();
		expect(screen.getByText(NAME_REQUIRED)).toBeInTheDocument();
	});

	it("creates a second document after closing and reopening the modal", async () => {
		render(<DocumentsCanvas />);

		const user = await openModal();
		await submitName("invoices");
		expect(await screen.findByRole("listitem")).toHaveTextContent("invoices");

		await user.click(screen.getByRole("button", { name: "New document" }));
		expect(screen.getByLabelText("Name")).toHaveValue("");
		await submitName("receipts");

		expect(await screen.findByText("receipts")).toBeInTheDocument();
		expect(screen.queryByText(NAME_REQUIRED)).not.toBeInTheDocument();
		expect(screen.getAllByRole("listitem")).toHaveLength(2);
	});
});
