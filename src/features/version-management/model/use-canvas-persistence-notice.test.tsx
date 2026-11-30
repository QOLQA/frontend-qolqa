import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { useSolutionStore } from "@fsd/entities/solution";
import { getTranslation, translations } from "@fsd/shared/i18n";
import type { TranslationDict } from "@fsd/shared/i18n";
import { toast } from "sonner";
import { useCanvasPersistenceNotice } from "./use-canvas-persistence-notice";

/**
 * The canvas store cannot reach the UI (FSD: entities never import features),
 * so it only flips `canvasPersistenceFailed`. This hook turns that flag into a
 * single toast per failure streak: a browser that keeps rejecting the write
 * would otherwise lose the canvas silently.
 */

vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

const NOTICE_EN =
	"Your changes could not be saved in this browser. Save the version to keep them.";

beforeEach(() => {
	vi.clearAllMocks();
	useSolutionStore.setState({ canvasPersistenceFailed: false });
});

describe("useCanvasPersistenceNotice", () => {
	it("has EN and ES copy for the notice", () => {
		expect(
			getTranslation(translations.en as TranslationDict, "toasts.canvasPersistenceFailed")
		).toBe(NOTICE_EN);
		expect(
			getTranslation(translations.es as TranslationDict, "toasts.canvasPersistenceFailed")
		).toBe(
			"No pudimos guardar tus cambios en este navegador. Guardá la versión para no perderlos."
		);
	});

	it("shows the notice once when the flag turns true", () => {
		const { unmount } = renderHook(() => useCanvasPersistenceNotice());
		expect(toast.error).not.toHaveBeenCalled();

		act(() => {
			useSolutionStore.setState({ canvasPersistenceFailed: true });
		});

		expect(toast.error).toHaveBeenCalledTimes(1);
		expect(toast.error).toHaveBeenCalledWith(NOTICE_EN);
		unmount();
	});

	it("does not repeat the notice for failures in the same streak", () => {
		const { unmount } = renderHook(() => useCanvasPersistenceNotice());

		act(() => {
			useSolutionStore.setState({ canvasPersistenceFailed: true });
		});
		act(() => {
			useSolutionStore.setState({ canvasPersistenceFailed: true });
			useSolutionStore.setState({ isChangingVersion: true });
		});

		expect(toast.error).toHaveBeenCalledTimes(1);
		unmount();
	});

	it("shows one notice per failure streak even when the host re-renders", () => {
		const { rerender, unmount } = renderHook(() => useCanvasPersistenceNotice());

		act(() => {
			useSolutionStore.setState({ canvasPersistenceFailed: true });
		});
		expect(toast.error).toHaveBeenCalledTimes(1);

		// The host (VersionDropdown) re-renders on every canvas frame and `t`
		// returns a new closure per render, so neither may re-fire the notice.
		rerender();
		rerender();

		expect(toast.error).toHaveBeenCalledTimes(1);
		unmount();
	});

	it("shows the notice again for a new streak after a recovery", () => {
		const { unmount } = renderHook(() => useCanvasPersistenceNotice());

		act(() => {
			useSolutionStore.setState({ canvasPersistenceFailed: true });
		});
		act(() => {
			useSolutionStore.setState({ canvasPersistenceFailed: false });
		});
		act(() => {
			useSolutionStore.setState({ canvasPersistenceFailed: true });
		});

		expect(toast.error).toHaveBeenCalledTimes(2);
		unmount();
	});
});
