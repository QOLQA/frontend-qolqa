"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Check, CircleAlert, Database } from "lucide-react";
import { getTemplates, type TemplateListItem } from "@fsd/entities/template";
import { cn } from "@fsd/shared/lib/classnames";
import { useTranslation } from "@fsd/shared/i18n/use-translation";
import { Modal } from "@fsd/shared/ui/modal";

const schema = z.object({
	name: z.string().trim().min(4),
});
type FormValues = z.infer<typeof schema>;

type TemplatesState =
	| { status: "loading" }
	| { status: "ready"; templates: TemplateListItem[] }
	| { status: "error" };

type SubmitResult = "failed" | "submitted";
type SubmitOutcome = SubmitResult | "invalid";

/** The design's six-slot skeleton, keyed by a stable literal. */
const SKELETON_CARDS = ["one", "two", "three", "four", "five", "six"] as const;

interface CreateFromTemplateModalProps {
	open: boolean;
	setOpen: (open: boolean) => void;
	/** Returning `false` keeps the modal open so the failure stays visible. */
	onSubmit: (name: string, templateSlug: string) => Promise<boolean | void>;
}

interface TemplatePickerProps {
	setOpen: (open: boolean) => void;
	onSubmit: (name: string, templateSlug: string) => Promise<boolean | void>;
}

/**
 * Mounts the picker only while open. Closing unmounts it, so every open starts
 * with a fresh `useForm` and re-registers its fields. This is the same
 * react-hook-form/React Compiler gotcha documented in `add-project-modal.tsx`:
 * `reset()` drops the field registry while the compiler memoizes
 * `register("name")`, so the app never resets a form that stays mounted.
 */
export function CreateFromTemplateModal({
	open,
	setOpen,
	onSubmit,
}: CreateFromTemplateModalProps) {
	if (!open) return null;

	return <TemplatePicker setOpen={setOpen} onSubmit={onSubmit} />;
}

function TemplatePicker({ setOpen, onSubmit }: TemplatePickerProps) {
	const { t } = useTranslation();
	const [templatesState, setTemplatesState] = useState<TemplatesState>({
		status: "loading",
	});
	const [loadAttempt, setLoadAttempt] = useState(0);
	const [selectedSlug, setSelectedSlug] = useState<string | null>(null);
	const [isNameEdited, setIsNameEdited] = useState(false);
	const [createFailed, setCreateFailed] = useState(false);

	const {
		register,
		handleSubmit: rhfHandleSubmit,
		formState: { errors, isSubmitting },
		setValue,
	} = useForm<FormValues>({
		resolver: zodResolver(schema),
	});

	useEffect(() => {
		let active = true;

		const loadTemplates = async () => {
			try {
				const result = await getTemplates();
				if (!active) return;

				setTemplatesState(
					result.ok
						? { status: "ready", templates: result.data }
						: { status: "error" },
				);
			} catch {
				if (active) setTemplatesState({ status: "error" });
			}
		};

		void loadTemplates();

		return () => {
			active = false;
		};
	}, [loadAttempt]);

	const handleRetry = () => {
		setTemplatesState({ status: "loading" });
		setLoadAttempt((attempt) => attempt + 1);
	};

	const handleSelectTemplate = (template: TemplateListItem) => {
		setSelectedSlug(template.slug);
		setCreateFailed(false);

		// Until the user types, the selected template names the project.
		if (!isNameEdited) {
			setValue("name", template.name, {
				shouldDirty: false,
				shouldValidate: false,
			});
		}
	};

	const formatTemplateMeta = (template: TemplateListItem) => {
		const versions =
			template.versions_count === 1
				? t("modals.createFromTemplate.meta.oneVersion")
				: t("modals.createFromTemplate.meta.manyVersions").replace(
						"{count}",
						String(template.versions_count),
					);
		const queries =
			template.queries_count === 1
				? t("modals.createFromTemplate.meta.oneQuery")
				: t("modals.createFromTemplate.meta.manyQueries").replace(
						"{count}",
						String(template.queries_count),
					);

		return `${versions}${t("modals.createFromTemplate.meta.separator")}${queries}`;
	};

	const handleSubmit = async (): Promise<boolean> => {
		setCreateFailed(false);
		if (!selectedSlug) return false;

		// A single result object keeps the outcome explicit: "invalid" when the
		// resolver rejects the values, "failed" when the create call fails or throws,
		// and "submitted" when it succeeds.
		const attempt: { outcome: SubmitOutcome } = { outcome: "invalid" };
		await rhfHandleSubmit(async (data) => {
			try {
				const result = await onSubmit(data.name, selectedSlug);
				attempt.outcome = result === false ? "failed" : "submitted";
			} catch {
				attempt.outcome = "failed";
			}
		})();

		// Shared Modal contract: `false` keeps the dialog open (invalid values or a
		// failed creation); `true` lets it close after a successful creation.
		if (attempt.outcome === "submitted") return true;

		setCreateFailed(attempt.outcome === "failed");
		return false;
	};

	const templates =
		templatesState.status === "ready" ? templatesState.templates : [];
	const hasTemplates = templates.length > 0;

	return (
		<Modal
			title={t("modals.createFromTemplate.title")}
			open
			setOpen={setOpen}
			onSubmit={handleSubmit}
			submitLabel={t("common.create")}
			isSubmitting={isSubmitting}
			submitDisabled={!selectedSlug}
			isBusy={templatesState.status === "loading"}
		>
			<div className="flex flex-col">
				<div className="flex flex-col gap-1">
					<div className="flex justify-between items-center gap-4">
						<label
							htmlFor="template-project-name"
							className="text-secondary-white shrink-0"
						>
							{t("modals.createFromTemplate.nameLabel")}
						</label>
						<input
							type="text"
							id="template-project-name"
							placeholder={t("modals.createFromTemplate.namePlaceholder")}
							{...register("name", {
								onChange: () => {
									setIsNameEdited(true);
								},
							})}
							disabled={isSubmitting}
							aria-describedby={
								errors.name ? "template-project-name-error" : undefined
							}
							className="w-full py-2 px-5 border border-gray rounded-md bg-terciary-gray focus:ring-2 focus:ring-white dark:focus:ring-blue focus:outline-none text-white disabled:opacity-50 disabled:cursor-not-allowed"
						/>
					</div>
					{errors.name?.type === "too_small" && (
						<p
							id="template-project-name-error"
							className="text-sm text-red-400 text-right"
						>
							{t("modals.addProject.nameTooShort")}
						</p>
					)}
				</div>

				<div className="mt-[18px] mb-2.5 flex items-baseline justify-between gap-4">
					<h3
						id="template-group-label"
						className="text-base font-semibold text-white"
					>
						{t("modals.createFromTemplate.templatesLabel")}
					</h3>
					{hasTemplates && (
						<p className="text-xs leading-[1.3] text-secondary-white">
							{t("modals.createFromTemplate.templatesHint")}
						</p>
					)}
				</div>

				{templatesState.status === "loading" && (
					<>
						<p role="status" className="mb-2.5 text-xs text-secondary-white">
							{t("modals.createFromTemplate.loading")}
						</p>
						<div className="grid grid-cols-3 gap-3" aria-hidden="true">
							{SKELETON_CARDS.map((card) => (
								<div
									key={card}
									className="flex min-h-[118px] flex-col items-center justify-center gap-2.5 rounded-xl border border-gray bg-terciary-gray p-4"
								>
									<span className="size-[34px] animate-pulse rounded-full bg-cuartenary-gray" />
									<span className="h-[10px] w-[72%] animate-pulse rounded bg-cuartenary-gray" />
									<span className="h-[9px] w-[52%] animate-pulse rounded bg-cuartenary-gray" />
								</div>
							))}
						</div>
						<p className="mt-3 text-sm leading-[1.45] text-secondary-white">
							{t("modals.createFromTemplate.loadingNote")}
						</p>
					</>
				)}

				{templatesState.status === "error" && (
					<div
						role="alert"
						className="flex items-start gap-3 rounded-xl border border-gray bg-terciary-gray p-4"
					>
						<CircleAlert
							className="size-5 shrink-0 text-red"
							aria-hidden="true"
						/>
						<div className="flex flex-col gap-1">
							<p className="text-base font-semibold text-white">
								{t("modals.createFromTemplate.errorTitle")}
							</p>
							<p className="text-sm text-secondary-white">
								{t("modals.createFromTemplate.errorBody")}
							</p>
							<button
								type="button"
								onClick={handleRetry}
								className="mt-2 self-start rounded-xl border border-gray px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-primary-gray focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
							>
								{t("modals.createFromTemplate.retry")}
							</button>
						</div>
					</div>
				)}

				{templatesState.status === "ready" && !hasTemplates && (
					<p className="rounded-xl border border-gray bg-terciary-gray p-6 text-center text-sm text-secondary-white">
						{t("modals.createFromTemplate.empty")}
					</p>
				)}

				{hasTemplates && (
					<div
						role="group"
						aria-labelledby="template-group-label"
						className="grid grid-cols-3 gap-3"
					>
						{templates.map((template) => {
							const isSelected = selectedSlug === template.slug;

							return (
								<button
									key={template.slug}
									type="button"
									aria-pressed={isSelected}
									disabled={isSubmitting}
									onClick={() => handleSelectTemplate(template)}
									className={cn(
										"relative flex min-h-[118px] flex-col items-center justify-center gap-1.5 rounded-xl border bg-terciary-gray text-center text-white transition-colors hover:border-lighter-gray hover:bg-cuartenary-gray focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:cursor-not-allowed disabled:opacity-50",
										isSelected
											? "border-2 border-white bg-cuartenary-gray p-[13px_11px]"
											: "border-gray p-3.5",
									)}
								>
									<span
										aria-hidden="true"
										className={cn(
											"text-secondary-white",
											isSelected && "text-white",
										)}
									>
										<Database className="size-[30px]" strokeWidth={1.6} />
									</span>
									<span className="text-base font-medium leading-[1.3]">
										{template.name}
									</span>
									<span className="text-xs leading-[1.3] text-secondary-white">
										{formatTemplateMeta(template)}
									</span>
									{isSelected && (
										<span
											aria-hidden="true"
											className="absolute top-2.5 right-2.5 grid size-[22px] place-items-center rounded-full bg-blue text-white"
										>
											<Check className="size-3.5" strokeWidth={3} />
										</span>
									)}
								</button>
							);
						})}
					</div>
				)}

				{hasTemplates && !isSubmitting && (
					<p className="mt-3 text-sm leading-[1.45] text-secondary-white">
						{t("modals.createFromTemplate.readyNote")}
					</p>
				)}

				{isSubmitting && (
					<>
						<p
							role="status"
							className="mt-4 flex items-center justify-center gap-2.5 text-sm text-secondary-white"
						>
							<span
								aria-hidden="true"
								className="size-4 animate-spin rounded-full border-2 border-gray border-t-white"
							/>
							{t("modals.createFromTemplate.creating")}
						</p>
						<p className="mt-3 text-sm leading-[1.45] text-secondary-white">
							{t("modals.createFromTemplate.creatingNote")}
						</p>
					</>
				)}

				{createFailed && (
					<p role="alert" className="mt-4 text-sm text-red-400">
						{t("modals.createFromTemplate.createError")}
					</p>
				)}
			</div>
		</Modal>
	);
}
