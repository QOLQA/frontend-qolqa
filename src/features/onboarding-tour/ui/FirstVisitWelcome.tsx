"use client";

import { useEffect, useState } from "react";
import { ArrowRight, CircleAlert, Compass } from "lucide-react";
import { getTemplates, type TemplateListItem } from "@fsd/entities/template";
import { useTranslation } from "@fsd/shared/i18n/use-translation";
import { cn } from "@fsd/shared/lib/classnames";
import { Button } from "@fsd/shared/ui/button";
import { useTourStore } from "../model/tour-store";
import type { TourTrack } from "../model/types";

const LEARNING_POINTS = ["learnSchema", "learnCompare", "learnWhy"] as const;

type ExampleState =
	| { status: "loading" }
	| { status: "ready"; template: TemplateListItem }
	| { status: "unavailable" };

/** The recommended example is the first template of the catalogue. */
const readRecommendedTemplate = async (): Promise<TemplateListItem | null> => {
	try {
		const result = await getTemplates();
		return result.ok ? (result.data[0] ?? null) : null;
	} catch {
		return null;
	}
};

type FirstVisitWelcomeProps = {
	/** Creates a project from the template and returns its id. */
	onCreateExampleProject: (
		name: string,
		templateSlug: string,
	) => Promise<string | null>;
	/** Creates the empty practice project of the full tutorial and returns its id. */
	onCreatePracticeProject: (name: string) => Promise<string | null>;
	onOpenProject: (projectId: string) => void;
	onBrowseTemplates: () => void;
};

/**
 * Empty state of the projects page: two ways to learn instead of every option
 * at once. The recommended example (the first template of the catalogue) opens
 * with the short walkthrough; the full tutorial builds a practice project from
 * scratch. Other templates stay one click away, and a blank project is in the
 * page header. When the templates cannot be loaded, only the tutorial shows.
 */
export function FirstVisitWelcome({
	onCreateExampleProject,
	onCreatePracticeProject,
	onOpenProject,
	onBrowseTemplates,
}: FirstVisitWelcomeProps) {
	const { t } = useTranslation();
	const [example, setExample] = useState<ExampleState>({ status: "loading" });
	/** The tour whose project is being created, so only its button says so. */
	const [creating, setCreating] = useState<TourTrack | null>(null);
	const isCreating = creating !== null;
	const [hasCreateFailed, setHasCreateFailed] = useState(false);

	useEffect(() => {
		let active = true;

		const loadExample = async () => {
			const recommended = await readRecommendedTemplate();
			if (!active) return;
			setExample(
				recommended
					? { status: "ready", template: recommended }
					: { status: "unavailable" },
			);
		};

		void loadExample();

		return () => {
			active = false;
		};
	}, []);

	const startTour = async (
		create: () => Promise<string | null>,
		track: TourTrack,
	) => {
		setCreating(track);
		setHasCreateFailed(false);
		let projectId: string | null = null;
		try {
			projectId = await create();
		} catch {
			projectId = null;
		}
		setCreating(null);
		if (!projectId) {
			setHasCreateFailed(true);
			return;
		}
		useTourStore.getState().start(projectId, track);
		onOpenProject(projectId);
	};

	const handleExplore = () => {
		if (example.status !== "ready") return;
		const { name, slug } = example.template;
		void startTour(() => onCreateExampleProject(name, slug), "example");
	};

	const handleFullTutorial = () => {
		void startTour(
			() => onCreatePracticeProject(t("tour.ui.practiceProjectName")),
			"full",
		);
	};

	const hasExample = example.status !== "unavailable";

	return (
		<section
			aria-labelledby="first-visit-title"
			className="mx-auto mb-12 max-w-[64rem] text-white motion-safe:animate-tour-pop"
		>
			<h2 id="first-visit-title" className="text-center text-h3 font-semibold">
				{t("tour.firstVisit.title")}
			</h2>
			<p className="mt-1.5 text-center text-p text-secondary-white">
				{t("tour.firstVisit.subtitle")}
			</p>

			<div
				className={cn(
					"mt-7 grid gap-5",
					hasExample ? "grid-cols-[1.35fr_1fr]" : "mx-auto max-w-[28rem]",
				)}
			>
				{hasExample && (
					<article className="flex flex-col gap-4 rounded-2xl border-2 border-blue bg-terciary-gray p-6 dark:bg-cuartenary-gray">
						<span className="self-start rounded-md bg-blue px-2 py-0.5 text-h7 font-semibold uppercase tracking-wider text-[#ffffff]">
							{t("tour.firstVisit.exampleBadge")}
						</span>
						<div className="flex items-center gap-4">
							<span className="flex size-[3.25rem] shrink-0 items-center justify-center rounded-xl bg-icon-active-bg text-blue">
								<Compass className="size-6" aria-hidden />
							</span>
							<div>
								<h3 className="text-h4 font-semibold">
									{example.status === "ready" ? (
										t("tour.firstVisit.exampleTitle").replace(
											"{name}",
											example.template.name,
										)
									) : (
										<span className="block h-5 w-56 animate-pulse rounded bg-gray" />
									)}
								</h3>
								<p className="mt-1 text-h6 text-secondary-white">
									{t("tour.firstVisit.exampleBody")}
								</p>
							</div>
						</div>
						<ol className="flex flex-col gap-2 text-h6">
							{LEARNING_POINTS.map((point, index) => (
								<li key={point} className="flex items-start gap-2">
									<span className="mt-px flex size-5 shrink-0 items-center justify-center rounded-full bg-blue text-h7 font-semibold text-[#ffffff]">
										{index + 1}
									</span>
									{t(`tour.firstVisit.${point}`)}
								</li>
							))}
						</ol>
						<div className="mt-auto flex items-center justify-between gap-4">
							<span className="text-h7 text-lighter-gray">
								{t("tour.firstVisit.exampleTime")}
							</span>
							<Button
								type="button"
								variant="success"
								size="lg"
								onClick={handleExplore}
								disabled={example.status !== "ready" || isCreating}
								className="cursor-pointer"
							>
								{creating === "example"
									? t("tour.firstVisit.exampleCreating")
									: t("tour.firstVisit.exampleCta")}
								<ArrowRight className="size-4" />
							</Button>
						</div>
					</article>
				)}

				<article className="flex flex-col gap-4 rounded-2xl border border-gray bg-terciary-gray p-6 dark:border-transparent dark:bg-cuartenary-gray">
					<span className="self-start rounded-md bg-secondary-gray px-2 py-0.5 text-h7 font-semibold uppercase tracking-wider text-secondary-white dark:bg-terciary-gray">
						{t("tour.firstVisit.tutorialBadge")}
					</span>
					<div>
						<h3 className="text-h4 font-semibold">
							{t("tour.firstVisit.tutorialTitle")}
						</h3>
						<p className="mt-1.5 text-h6 text-secondary-white">
							{t("tour.firstVisit.tutorialBody")}
						</p>
					</div>
					<div className="mt-auto flex items-center justify-between gap-4">
						<span className="text-h7 text-lighter-gray">
							{t("tour.firstVisit.tutorialTime")}
						</span>
						<Button
							type="button"
							variant="outline"
							size="lg"
							onClick={handleFullTutorial}
							disabled={isCreating}
							className="cursor-pointer border-gray bg-transparent text-white hover:bg-primary-gray hover:text-white dark:border-gray"
						>
							{creating === "full"
								? t("tour.firstVisit.tutorialCreating")
								: t("tour.firstVisit.tutorialCta")}
							<ArrowRight className="size-4" />
						</Button>
					</div>
				</article>
			</div>

			{hasCreateFailed && (
				<p
					role="alert"
					className="mt-4 flex items-center justify-center gap-2 text-h6 text-red-400"
				>
					<CircleAlert className="size-4" aria-hidden />
					{t("tour.firstVisit.createError")}
				</p>
			)}

			{hasExample && (
				<div className="mt-5 flex justify-center text-h6">
					<button
						type="button"
						onClick={onBrowseTemplates}
						disabled={isCreating}
						className="cursor-pointer text-secondary-white underline underline-offset-[0.1875rem] hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
					>
						{t("tour.firstVisit.moreTemplates")}
					</button>
				</div>
			)}
		</section>
	);
}
