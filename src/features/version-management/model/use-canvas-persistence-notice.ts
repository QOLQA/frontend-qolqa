"use client";

import { useEffect } from "react";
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
 */
export function useCanvasPersistenceNotice(): void {
	const { t } = useTranslation();
	const persistenceFailed = useSolutionStore(
		(state) => state.canvasPersistenceFailed
	);

	useEffect(() => {
		if (!persistenceFailed) return;

		toast.error(t("toasts.canvasPersistenceFailed"));
	}, [persistenceFailed, t]);
}
