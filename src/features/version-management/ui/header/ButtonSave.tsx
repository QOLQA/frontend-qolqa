import { Save } from "@fsd/shared/ui/icons/HeaderIcons";
import { saveCanvas } from "../../lib";
import { useSolutionStore } from "@fsd/entities/solution";
import { toast } from "sonner";
import { useTranslation } from "@fsd/shared/i18n/use-translation";
import { Tooltip, TooltipContent, TooltipTrigger } from "@fsd/shared/ui/tooltip";

/** Saves the open version. The project thumbnail is built by the backend from it. */
export const ButtonSave = () => {
	const { t } = useTranslation();
	const Id = useSolutionStore((state) => state.id);
	const versionId = useSolutionStore((state) => state.selectedVersionId);

	const handleSave = async () => {
		try {
			await saveCanvas(Id, versionId, undefined, false);
			toast.success(t("toasts.canvasSaved"));
		} catch {
			toast.error(t("toasts.errorSavingCanvas"));
		}
	};

	return (
		<Tooltip delayDuration={300}>
			<TooltipTrigger asChild>
				<button
					type="button"
					className="group cursor-pointer"
					onClick={handleSave}
					aria-label={t("header.saveChanges")}
				>
					<Save className="text-icon-muted cursor-pointer group-hover:text-icon-intense transition-colors duration-300" />
				</button>
			</TooltipTrigger>
			<TooltipContent side="bottom" sideOffset={6}>
				{t("header.saveChanges")}
			</TooltipContent>
		</Tooltip>
	);
};
