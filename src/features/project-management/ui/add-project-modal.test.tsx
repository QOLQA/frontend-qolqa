import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AddProjectModal } from "./add-project-modal";

const NAME_TOO_SHORT = "Name must be at least 4 characters long.";

/** Mirrors the real caller: the parent owns `open` and reopens the modal after a create. */
function ProjectsPage() {
	const [open, setOpen] = useState(false);
	const [projects, setProjects] = useState<string[]>([]);

	return (
		<>
			<button type="button" onClick={() => setOpen(true)}>
				New project
			</button>
			<ul aria-label="projects">
				{projects.map((project) => (
					<li key={project}>{project}</li>
				))}
			</ul>
			<AddProjectModal
				open={open}
				setOpen={setOpen}
				onSubmit={async (name) => {
					setProjects((current) => [...current, name]);
				}}
			/>
		</>
	);
}

async function openModal() {
	const user = userEvent.setup();
	await user.click(screen.getByRole("button", { name: "New project" }));
	expect(screen.getByRole("dialog")).toBeInTheDocument();
	return user;
}

async function submitName(name: string) {
	await userEvent.type(screen.getByLabelText("Project Name:"), name);
	await userEvent.click(screen.getByRole("button", { name: "Create" }));
}

describe("AddProjectModal", () => {
	it("creates a project from a valid name and shows no validation error", async () => {
		render(<ProjectsPage />);

		await openModal();
		await submitName("qolqa");

		expect(await screen.findByRole("listitem")).toHaveTextContent("qolqa");
		expect(screen.queryByText(NAME_TOO_SHORT)).not.toBeInTheDocument();
	});

	it("rejects a name shorter than four characters without creating a project", async () => {
		const onSubmit = vi.fn(async () => {});
		render(<AddProjectModal open setOpen={vi.fn()} onSubmit={onSubmit} />);

		await submitName("abc");

		expect(onSubmit).not.toHaveBeenCalled();
		expect(screen.getByText(NAME_TOO_SHORT)).toBeInTheDocument();
	});

	it("creates a second project after closing and reopening the modal", async () => {
		render(<ProjectsPage />);

		const user = await openModal();
		await submitName("qolqa");
		expect(await screen.findByRole("listitem")).toHaveTextContent("qolqa");

		await user.click(screen.getByRole("button", { name: "New project" }));
		expect(screen.getByLabelText("Project Name:")).toHaveValue("");
		await submitName("capibara");

		expect(await screen.findByText("capibara")).toBeInTheDocument();
		expect(screen.queryByText(NAME_TOO_SHORT)).not.toBeInTheDocument();
		expect(screen.getAllByRole("listitem")).toHaveLength(2);
	});
});
