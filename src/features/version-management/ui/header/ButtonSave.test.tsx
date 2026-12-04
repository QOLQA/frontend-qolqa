import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { Node } from "@xyflow/react";
import {
	useSolutionStore,
	type TableData,
	type VersionFrontend,
} from "@fsd/entities/solution";
import { uploadImage } from "@fsd/shared/lib/image";
import { toast } from "sonner";

const { mockSaveVersionDiagram } = vi.hoisted(() => ({
	mockSaveVersionDiagram: vi.fn(),
}));

vi.mock("@fsd/shared/lib/image", () => ({ uploadImage: vi.fn() }));
vi.mock("../../model/actions", () => ({
	saveVersionDiagram: mockSaveVersionDiagram,
	createEmptyVersion: vi.fn(),
	duplicateVersion: vi.fn(),
	deleteVersion: vi.fn(),
	renameVersion: vi.fn(),
}));
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

import { ButtonSave } from "./ButtonSave";

function makeNode(): Node<TableData> {
	return {
		id: "customers",
		type: "table",
		position: { x: 0, y: 0 },
		data: {
			id: "customers",
			label: "Customers",
			columns: [{ id: "name", name: "name", type: "STRING" }],
		},
	};
}

const clickSave = async () => {
	const user = userEvent.setup();
	await user.click(screen.getByRole("button", { name: "Save changes" }));
};

beforeEach(() => {
	vi.clearAllMocks();
	mockSaveVersionDiagram.mockResolvedValue({ ok: true, data: null });

	const version: VersionFrontend = {
		_id: "v1",
		solution_id: "project",
		description: "project v1.0",
		nodes: [makeNode()],
		edges: [],
	};
	const state = useSolutionStore.getState();
	state.setId("project");
	state.setVersions([version]);
	state.setNodes(structuredClone(version.nodes));
	state.setEdges([]);
	state.setSelectedVersionId("v1");
});

describe("ButtonSave", () => {
	it("saves only the diagram: no screenshot and no image upload", async () => {
		render(<ButtonSave />);
		await clickSave();

		await waitFor(() => expect(toast.success).toHaveBeenCalled());
		expect(mockSaveVersionDiagram).toHaveBeenCalledTimes(1);
		expect(uploadImage).not.toHaveBeenCalled();
	});

	it("saves the diagram through the version action", async () => {
		render(<ButtonSave />);
		await clickSave();

		await waitFor(() => expect(mockSaveVersionDiagram).toHaveBeenCalledTimes(1));
		const [solutionId, versionId, diagram] = mockSaveVersionDiagram.mock
			.calls[0] as [string, string, { submodels: unknown[] }];
		expect(solutionId).toBe("project");
		expect(versionId).toBe("v1");
		expect(diagram.submodels).toHaveLength(1);
	});

	it("reports a failed save and does not claim success", async () => {
		mockSaveVersionDiagram.mockResolvedValueOnce({
			ok: false,
			status: 500,
			detail: "boom",
		});
		render(<ButtonSave />);
		await clickSave();

		await waitFor(() => expect(toast.error).toHaveBeenCalled());
		expect(toast.success).not.toHaveBeenCalled();
	});
});
