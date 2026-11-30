"use client";

import { useEffect, useRef } from "react";
import { useSolutionStore } from "@fsd/entities/solution";
import { useTranslation } from "@fsd/shared/i18n/use-translation";
import { toast } from "sonner";

/**
 * Warns once per failure streak when the canvas cannot be written to
 * `localStorage` (S12).
 *
 * The store only flips `canvasPersistenceFailed` (an entity cannot show a
 * toast), and the storage reports a failure once per streak, so the flag turns
 * true once no matter how many retries fail. Saving the version is the way out
 * of the situation: the server copy is unaffected by the browser storage.
 *
 * The notice must fire once per false -> true transition, not once per render:
 * the host (VersionDropdown) re-renders on every canvas frame because it
 * subscribes to `nodes`, and `t` is a new closure on every render, so neither
 * the render count nor `t` identity can gate the toast. The previous flag value
 * lives in a ref and only the transition triggers it.
 */
export function useCanvasPersistenceNotice(): void {
	const { t } = useTranslation();
	const persistenceFailed = useSolutionStore(
		(state) => state.canvasPersistenceFailed
	);
	const notice = t("toasts.canvasPersistenceFailed");
	const wasFailing = useRef(false);

	useEffect(() => {
		const isNewFailure = persistenceFailed && !wasFailing.current;
		wasFailing.current = persistenceFailed;
		if (!isNewFailure) return;

		toast.error(notice);
	}, [persistenceFailed, notice]);
}
