"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Check, ChevronDown, CircleAlert, Database } from "lucide-react";
import {
	getTemplate,
	getTemplates,
	versionShortLabel,
	type TemplateDetail,
	type TemplateListItem,
} from "@fsd/entities/template";
import { cn } from "@fsd/shared/lib/classnames";
import { useTranslation } from "@fsd/shared/i18n/use-translation";
import { Modal } from "@fsd/shared/ui/modal";
import { TemplateDetailPanel } from "./template-detail-panel";

const schema = z.object({
	name: z.string().trim().min(4),
});
type FormValues = z.infer<typeof schema>;

type TemplatesState =
	| { status: "loading" }
	| { status: "ready"; templates: TemplateListItem[] }
	| { status: "error" };

type DetailState =
	| { status: "idle" }
	| { status: "loading" }
	| { status: "ready"; detail: TemplateDetail }
	| { status: "error" };

type SubmitResult = "failed" | "submitted";
type SubmitOutcome = SubmitResult | "invalid";

/** Four-slot list skeleton, one row per template the catalogue usually has. */
const SKELETON_ROWS = ["one", "two", "three", "four"] as const;

const DETAIL_REGION_ID = "template-detail-region";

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

/**
 * One list of templates, each a single line (name, description, counts). The
 * first template is the recommended one and comes selected; only the selected
 * template opens up to say which two designs it compares, and the full detail
 * (schemas, tables and queries) waits behind "see schema and queries", so
 * nothing technical is shown before the user asks for it.
 */
function TemplatePicker({ setOpen, onSubmit }: TemplatePickerProps) {
	const { t } = useTranslation();
	const [templatesState, setTemplatesState] = useState<TemplatesState>({
		status: "loading",
	});
	const [loadAttempt, setLoadAttempt] = useState(0);
	const [selectedSlug, setSelectedSlug] = useState<string | null>(null);
	const [detailState, setDetailState] = useState<DetailState>({
		status: "idle",
	});
	const [detailAttempt, setDetailAttempt] = useState(0);
	const [isDetailOpen, setIsDetailOpen] = useState(false);
	const [isNameEdited, setIsNameEdited] = useState(false);
	const [createFailed, setCreateFailed] = useState(false);

	const {
		register,
		handleSubmit: rhfHandleSubmit,
		formState: { errors, isSubmitting },
		getValues,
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

				if (!result.ok) {
					setTemplatesState({ status: "error" });
					return;
				}
				setTemplatesState({ status: "ready", templates: result.data });

				// The recommended template comes selected, so one click creates it,
				// and names the project unless the user already typed a name.
				const recommended = result.data[0];
				if (!recommended) return;
				setSelectedSlug((current) => current ?? recommended.slug);
				if (!getValues("name")) {
					setValue("name", recommended.name, {
						shouldDirty: false,
						shouldValidate: false,
					});
				}
			} catch {
				if (active) setTemplatesState({ status: "error" });
			}
		};

		void loadTemplates();

		return () => {
			active = false;
		};
	}, [loadAttempt, getValues, setValue]);

	// The `active` flag drops a stale detail: selecting another template
	// re-runs this effect, so a slower previous response cannot overwrite the
	// newer one (user clicks A then B quickly and B must win).
	useEffect(() => {
		if (!selectedSlug) return;

		let active = true;

		const loadDetail = async () => {
			try {
				const result = await getTemplate(selectedSlug);
				if (!active) return;

				setDetailState(
					result.ok
						? { status: "ready", detail: result.data }
						: { status: "error" },
				);
			} catch {
				if (active) setDetailState({ status: "error" });
			}
		};

		void loadDetail();

		return () => {
			active = false;
		};
	}, [selectedSlug, detailAttempt]);

	const handleRetry = () => {
		setTemplatesState({ status: "loading" });
		setLoadAttempt((attempt) => attempt + 1);
	};

	const handleRetryDetail = () => {
		setDetailState({ status: "loading" });
		setDetailAttempt((attempt) => attempt + 1);
	};

	const handleSelectTemplate = (template: TemplateListItem) => {
		if (selectedSlug === template.slug) {
			// Re-selecting after an error retries the detail.
			if (detailState.status === "error") handleRetryDetail();
			return;
		}

		setSelectedSlug(template.slug);
		setIsDetailOpen(false);
		setCreateFailed(false);
		setDetailState({ status: "loading" });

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
	const recommendedSlug = templates[0]?.slug;

	const renderComparison = () => {
		if (detailState.status === "loading" || detailState.status === "idle") {
			return (
				<p
					role="status"
					className="flex items-center gap-2 text-h7 text-secondary-white"
				>
					<span
						aria-hidden="true"
						className="size-3.5 animate-spin rounded-full border-2 border-gray border-t-white"
					/>
					{t("modals.createFromTemplate.detailLoading")}
				</p>
			);
		}

		if (detailState.status === "error") {
			return (
				<div
					role="alert"
					className="flex flex-wrap items-center gap-x-3 gap-y-1 text-h7"
				>
					<CircleAlert
						className="size-4 shrink-0 text-red"
						aria-hidden="true"
					/>
					<span className="text-white">
						{t("modals.createFromTemplate.detailErrorTitle")}
					</span>
					<button
						type="button"
						onClick={handleRetryDetail}
						className="cursor-pointer font-medium text-white underline underline-offset-[0.1875rem] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
					>
						{t("modals.createFromTemplate.detailRetry")}
					</button>
				</div>
			);
		}

		const [first, second] = detailState.detail.versions;

		return (
			<div className="flex flex-wrap items-center gap-2 text-h7 text-secondary-white">
				{first && second && (
					<>
						<span>{t("modals.createFromTemplate.compares")}</span>
						<span className="rounded-md border border-gray bg-secondary-gray px-2 py-0.5 text-white">
							{versionShortLabel(first)}
						</span>
						<span className="text-lighter-gray">
							{t("modals.createFromTemplate.versus")}
						</span>
						<span className="rounded-md border border-gray bg-secondary-gray px-2 py-0.5 text-white">
							{versionShortLabel(second)}
						</span>
					</>
				)}
				<button
					type="button"
					aria-expanded={isDetailOpen}
					aria-controls={DETAIL_REGION_ID}
					onClick={() => setIsDetailOpen((open) => !open)}
					className="ml-auto inline-flex cursor-pointer items-center gap-1 font-medium text-blue hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white dark:text-white"
				>
					{isDetailOpen
						? t("modals.createFromTemplate.hideDetail")
						: t("modals.createFromTemplate.showDetail")}
					<ChevronDown
						aria-hidden="true"
						className={cn(
							"size-3.5 motion-safe:transition-transform",
							isDetailOpen && "rotate-180",
						)}
					/>
				</button>
			</div>
		);
	};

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
			contentClassName="w-[42rem] max-h-[calc(100dvh-2rem)] overflow-hidden"
			bodyClassName="flex min-h-0 flex-col overflow-hidden"
		>
			<div className="flex min-h-0 flex-col">
				<p className="shrink-0 text-h6 text-secondary-white">
					{t("modals.createFromTemplate.subtitle")}
				</p>
				<h3 id="template-group-label" className="sr-only">
					{t("modals.createFromTemplate.templatesLabel")}
				</h3>

				{templatesState.status === "loading" && (
					<>
						<p role="status" className="mt-4 text-h7 text-secondary-white">
							{t("modals.createFromTemplate.loading")}
						</p>
						<div className="mt-2 flex flex-col gap-2" aria-hidden="true">
							{SKELETON_ROWS.map((row) => (
								<div
									key={row}
									className="flex min-h-[4.25rem] items-center gap-3.5 rounded-xl border border-gray bg-terciary-gray px-4 py-3"
								>
									<span className="size-11 shrink-0 animate-pulse rounded-[0.625rem] bg-cuartenary-gray" />
									<span className="flex w-full flex-col gap-1.5">
										<span className="h-2.5 w-[40%] animate-pulse rounded bg-cuartenary-gray" />
										<span className="h-2 w-[64%] animate-pulse rounded bg-cuartenary-gray" />
									</span>
								</div>
							))}
						</div>
					</>
				)}

				{templatesState.status === "error" && (
					<div
						role="alert"
						className="mt-4 flex items-start gap-3 rounded-xl border border-gray bg-terciary-gray p-4"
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
					<p className="mt-4 rounded-xl border border-gray bg-terciary-gray p-6 text-center text-sm text-secondary-white">
						{t("modals.createFromTemplate.empty")}
					</p>
				)}

				{hasTemplates && (
					<div
						role="group"
						aria-labelledby="template-group-label"
						className="mt-4 flex min-h-0 flex-auto flex-col gap-2 overflow-y-auto p-1 custom-scrollbar"
					>
						{templates.map((template) => {
							const isSelected = selectedSlug === template.slug;

							return (
								<div
									key={template.slug}
									className={cn(
										"rounded-xl bg-terciary-gray",
										isSelected
											? "border-2 border-white bg-cuartenary-gray"
											: "border border-gray",
									)}
								>
									<button
										type="button"
										aria-pressed={isSelected}
										disabled={isSubmitting}
										onClick={() => handleSelectTemplate(template)}
										className={cn(
											"flex w-full items-center gap-3.5 rounded-[0.625rem] text-left text-white transition-colors hover:bg-cuartenary-gray focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:cursor-not-allowed disabled:opacity-50",
											isSelected ? "px-[0.9375rem] py-[0.6875rem]" : "px-4 py-3",
										)}
									>
										<span
											className={cn(
												"flex size-11 shrink-0 items-center justify-center rounded-[0.625rem] bg-cuartenary-gray",
												isSelected && "bg-icon-active-bg",
											)}
										>
											<Database
												aria-hidden="true"
												strokeWidth={1.6}
												className={cn(
													"size-[1.125rem]",
													isSelected ? "text-blue dark:text-white" : "text-secondary-white",
												)}
											/>
										</span>
										<span className="flex min-w-0 flex-col gap-0.5">
											<span className="flex items-center gap-2 text-h6 font-semibold">
												{template.name}
												{template.slug === recommendedSlug && (
													<span className="rounded bg-blue px-1.5 py-px text-[0.625rem] font-semibold uppercase tracking-wider text-[#ffffff]">
														{t("modals.createFromTemplate.recommended")}
													</span>
												)}
											</span>
											<span className="text-h7 text-secondary-white">
												{template.description}
											</span>
											<span className="text-[0.6875rem] text-lighter-gray">
												{formatTemplateMeta(template)}
											</span>
										</span>
										{isSelected ? (
											<span
												aria-hidden="true"
												className="ml-auto grid size-5 shrink-0 place-items-center rounded-full bg-blue text-[#ffffff]"
											>
												<Check className="size-3" strokeWidth={3} />
											</span>
										) : (
											<span
												aria-hidden="true"
												className="ml-auto size-5 shrink-0 rounded-full border-2 border-semilighter-gray"
											/>
										)}
									</button>

									{isSelected && (
										<div className="mx-[0.9375rem] mb-3 border-t border-dashed border-gray pt-2.5">
											{renderComparison()}
										</div>
									)}

									{isSelected &&
										isDetailOpen &&
										detailState.status === "ready" && (
											<div
												id={DETAIL_REGION_ID}
												className="mx-2 mb-2"
											>
												<TemplateDetailPanel detail={detailState.detail} />
											</div>
										)}
								</div>
							);
						})}
					</div>
				)}

				<div className="mt-4 flex shrink-0 flex-col gap-1">
						<div className="flex items-center gap-3">
							<label
								htmlFor="template-project-name"
								className="shrink-0 text-h7 text-secondary-white"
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
								className="w-full rounded-md border border-gray bg-terciary-gray px-3 py-1.5 text-h6 text-white focus:outline-none focus:ring-2 focus:ring-white disabled:cursor-not-allowed disabled:opacity-50 dark:focus:ring-blue"
							/>
						</div>
						{errors.name?.type === "too_small" && (
							<p
								id="template-project-name-error"
								className="text-right text-sm text-red-400"
							>
								{t("modals.addProject.nameTooShort")}
							</p>
						)}
				</div>

				{isSubmitting && (
					<p
						role="status"
						className="mt-3 flex shrink-0 items-center justify-center gap-2.5 text-sm text-secondary-white"
					>
						<span
							aria-hidden="true"
							className="size-4 animate-spin rounded-full border-2 border-gray border-t-white"
						/>
						{t("modals.createFromTemplate.creating")}
					</p>
				)}

				{createFailed && (
					<p role="alert" className="mt-3 shrink-0 text-sm text-red-400">
						{t("modals.createFromTemplate.createError")}
					</p>
				)}
			</div>
		</Modal>
	);
}
