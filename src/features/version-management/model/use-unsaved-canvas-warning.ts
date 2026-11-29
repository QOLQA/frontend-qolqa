"use client";

import { useEffect } from "react";
import { hasUnsavedCanvasChanges } from "../lib/canvas-changes";
import { getSolutionState } from "./solution-state";

/**
 * Warns before the page is unloaded while the canvas has unsaved changes (S10).
 *
 * The listener is registered once on mount and decides at unload time from the
 * current store state, so no canvas change (every drag frame is one) evaluates
 * the unchanged-canvas check; only the actual unload does.
 */
export function useUnsavedCanvasWarning() {
	useEffect(() => {
		const handleBeforeUnload = (event: BeforeUnloadEvent) => {
			if (!hasUnsavedCanvasChanges(getSolutionState())) return;
			event.preventDefault();
			event.returnValue = "";
		};

		window.addEventListener("beforeunload", handleBeforeUnload);
		return () => window.removeEventListener("beforeunload", handleBeforeUnload);
	}, []);
}
