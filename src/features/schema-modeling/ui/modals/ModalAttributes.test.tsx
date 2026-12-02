import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ModalAttributes } from "./ModalAttributes";

type TableAttribute = {
	id: string;
	name: string;
	type: string;
	ableToEdit: boolean;
};

type SubmittedAttribute = TableAttribute[];
type SubmittedType = "create" | "update";

const createdAttribute = (name: string): TableAttribute => ({
	id: "",
	name,
	type: "string",
	ableToEdit: true,
});

const existingAttribute = (name: string): TableAttribute => ({
	id: "attr-1",
	name,
	type: "string",
	ableToEdit: true,
});

/** Mirrors the real caller (`TableNodeContainer`), which mounts the modal only while it is open. */
function NodeAttributes() {
	const [open, setOpen] = useState(false);
	const [submissions, setSubmissions] = useState<SubmittedAttribute[]>([]);

	return (
		<>
			<button type="button" onClick={() => setOpen(true)}>
				Add attributes
			</button>
			<ul aria-label="submissions">
				{submissions.map((attributes, submission) => (
					<li key={submission}>
						{attributes.map((attribute) => attribute.name).join(", ")}
					</li>
				))}
			</ul>
			{open && (
				<ModalAttributes
					open={open}
					setOpen={setOpen}
					type="create"
					onSubmit={(attributes) => setSubmissions((current) => [...current, attributes])}
				/>
			)}
		</>
	);
}

describe("ModalAttributes", () => {
	it("submits a created attribute with the typed name", async () => {
		const onSubmit = vi.fn<(attributes: SubmittedAttribute, type: SubmittedType) => void>();
		render(
			<ModalAttributes open setOpen={vi.fn()} type="create" onSubmit={onSubmit} />,
		);

		await userEvent.type(screen.getByPlaceholderText("Attribute name"), "email");
		await userEvent.click(screen.getByRole("button", { name: "Create" }));

		expect(onSubmit).toHaveBeenCalledTimes(1);
		expect(onSubmit.mock.calls[0][1]).toBe("create");
		expect(onSubmit.mock.calls[0][0]).toEqual([createdAttribute("email")]);
	});

	it("submits an edited attribute with its updated name", async () => {
		const onSubmit = vi.fn<(attributes: SubmittedAttribute, type: SubmittedType) => void>();
		render(
			<ModalAttributes
				open
				setOpen={vi.fn()}
				type="update"
				attributesToUpdate={[existingAttribute("old_name")]}
				onSubmit={onSubmit}
			/>,
		);

		const nameInput = screen.getByDisplayValue("old_name");
		await userEvent.clear(nameInput);
		await userEvent.type(nameInput, "new_name");
		await userEvent.click(screen.getByRole("button", { name: "Update" }));

		expect(onSubmit).toHaveBeenCalledTimes(1);
		expect(onSubmit.mock.calls[0][1]).toBe("update");
		expect(onSubmit.mock.calls[0][0]).toEqual([existingAttribute("new_name")]);
	});

	it("submits a second attribute after closing and reopening the modal", async () => {
		render(<NodeAttributes />);

		const user = userEvent.setup();
		await user.click(screen.getByRole("button", { name: "Add attributes" }));
		await userEvent.type(screen.getByPlaceholderText("Attribute name"), "email");
		await userEvent.click(screen.getByRole("button", { name: "Create" }));
		expect(await screen.findByRole("listitem")).toHaveTextContent("email");

		await user.click(screen.getByRole("button", { name: "Add attributes" }));
		const reopenedInput = screen.getByPlaceholderText("Attribute name");
		expect(reopenedInput).toHaveValue("");
		await userEvent.type(reopenedInput, "phone");
		await userEvent.click(screen.getByRole("button", { name: "Create" }));

		const submissions = screen.getAllByRole("listitem");
		expect(submissions).toHaveLength(2);
		expect(submissions[1]).toHaveTextContent("phone");
	});
});
