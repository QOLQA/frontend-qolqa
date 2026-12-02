import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ModalAddCollection } from "./ModalAddCollection";

const NAME_TOO_SHORT = "Name must be at least 4 characters long.";

/** Mirrors the real caller: the parent owns `open` and reopens the modal after a create. */
function Canvas() {
	const [open, setOpen] = useState(false);
	const [collections, setCollections] = useState<string[]>([]);

	return (
		<>
			<button type="button" onClick={() => setOpen(true)}>
				New collection
			</button>
			<ul aria-label="collections">
				{collections.map((collection) => (
					<li key={collection}>{collection}</li>
				))}
			</ul>
			<ModalAddCollection
				open={open}
				setOpen={setOpen}
				onSubmit={(name) => setCollections((current) => [...current, name])}
			/>
		</>
	);
}

async function openModal() {
	const user = userEvent.setup();
	await user.click(screen.getByRole("button", { name: "New collection" }));
	expect(screen.getByRole("dialog")).toBeInTheDocument();
	return user;
}

async function submitName(name: string) {
	await userEvent.type(screen.getByLabelText("Name"), name);
	await userEvent.click(screen.getByRole("button", { name: "Create" }));
}

describe("ModalAddCollection", () => {
	it("creates a collection from a valid name and shows no validation error", async () => {
		render(<Canvas />);

		await openModal();
		await submitName("collection");

		expect(await screen.findByRole("listitem")).toHaveTextContent("collection");
		expect(screen.queryByText(NAME_TOO_SHORT)).not.toBeInTheDocument();
	});

	it("rejects a name shorter than four characters without creating a collection", async () => {
		const onSubmit = vi.fn();
		render(<ModalAddCollection open setOpen={vi.fn()} onSubmit={onSubmit} />);

		await submitName("abc");

		expect(onSubmit).not.toHaveBeenCalled();
		expect(screen.getByText(NAME_TOO_SHORT)).toBeInTheDocument();
	});

	it("creates a second collection after closing and reopening the modal", async () => {
		render(<Canvas />);

		const user = await openModal();
		await submitName("customers");
		expect(await screen.findByRole("listitem")).toHaveTextContent("customers");

		await user.click(screen.getByRole("button", { name: "New collection" }));
		expect(screen.getByLabelText("Name")).toHaveValue("");
		await submitName("orders");

		expect(await screen.findByText("orders")).toBeInTheDocument();
		expect(screen.queryByText(NAME_TOO_SHORT)).not.toBeInTheDocument();
		expect(screen.getAllByRole("listitem")).toHaveLength(2);
	});
});
