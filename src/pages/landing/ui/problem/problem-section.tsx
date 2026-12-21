"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { useLandingTranslation } from "../../model/landing-locale";
import { cn } from "@fsd/shared/lib/classnames";
import { ECOMMERCE_V1, ECOMMERCE_V2, type DemoSchema } from "../../config/demo-data";
import {
	ECOMMERCE_V1_LABEL,
	ECOMMERCE_V1_METRICS,
	ECOMMERCE_V2_LABEL,
	ECOMMERCE_V2_METRICS,
	getMetricsTotal,
	type DemoMetricValues,
} from "../../config/demo-metrics";
import { SECTION_IDS } from "../../config/links";
import { CANVAS_SURFACE_CLASS } from "../app-preview/canvas-surface";
import { DemoCanvas } from "../app-preview/demo-canvas";
import { FitStage } from "../app-preview/fit-stage";
import { DISPLAY_CLASS, Eyebrow, MONO_CLASS, WRAP_CLASS } from "../primitives/typography";
import { createProblemAnimation } from "./animation";

interface DesignCardProps {
	name: string;
	version: string;
	schema: DemoSchema;
	metrics: DemoMetricValues;
	isBest: boolean;
}

function DesignCard({ name, version, schema, metrics, isBest }: DesignCardProps) {
	const { t } = useLandingTranslation();
	const scores = [
		{ key: "total", label: t("landing.problem.totalLabel") },
		{ key: "completude", label: t("landing.problem.completudeLabel") },
	];

	return (
		<div
			data-design
			data-best={isBest}
			data-total={getMetricsTotal(metrics)}
			data-completude={metrics.completude}
			className="group/design relative overflow-hidden rounded-2xl border border-(--lp-line) bg-(--lp-s1) transition-[border-color,box-shadow] duration-500 data-[winner=true]:border-(--lp-green) data-[winner=true]:shadow-[0_0_0_0.25rem_color-mix(in_srgb,var(--lp-green)_18%,transparent)]"
		>
			{isBest && (
				<span
					data-best-pill
					className="absolute top-3 right-4 z-[2] translate-y-2 rounded-full bg-(--lp-green) px-2.5 py-1 text-[0.6875rem] font-semibold text-[#fff] opacity-0"
				>
					{t("landing.problem.best")}
				</span>
			)}
			<div className="flex items-center justify-between border-b border-(--lp-line) px-5 py-4 text-sm font-semibold text-(--lp-text)">
				{name}
				<span className={cn(MONO_CLASS, "text-xs font-normal text-(--lp-muted)", isBest && "mr-24")}>
					{version}
				</span>
			</div>
			<div inert>
				<FitStage paddingRem={1.5} className={cn("aspect-[3/2] border-b border-(--lp-line)", CANVAS_SURFACE_CLASS)}>
					<DemoCanvas schema={schema} />
				</FitStage>
			</div>
			<div className="grid grid-cols-2">
				{scores.map((score) => (
					<div key={score.key} className="px-5 py-4 [&+&]:border-l [&+&]:border-(--lp-line)">
						<span className="text-xs text-(--lp-muted)">{score.label}</span>
						<span
							data-score={score.key}
							className={cn(MONO_CLASS, "block text-[1.75rem] leading-[1.2] text-(--lp-muted) group-data-[revealed=true]/design:text-(--lp-strong)")}
						>
							?
						</span>
					</div>
				))}
			</div>
		</div>
	);
}

export function ProblemSection() {
	const { t } = useLandingTranslation();
	const rootRef = useRef<HTMLElement>(null);

	useGSAP(() => {
		if (rootRef.current) createProblemAnimation(rootRef.current);
	}, { scope: rootRef });

	const pains = [1, 2, 3].map((index) => ({
		index,
		title: t(`landing.problem.pain${index}Title`),
		text: t(`landing.problem.pain${index}Text`),
	}));

	return (
		<section ref={rootRef} id={SECTION_IDS.problem} className="relative pt-32 pb-16">
			<div className={WRAP_CLASS}>
				<Eyebrow>{t("landing.problem.eyebrow")}</Eyebrow>
				<p data-problem="manifesto" className={cn(DISPLAY_CLASS, "mt-5 max-w-[22ch] text-[clamp(2rem,4.4vw,3.75rem)]/[1.02]")}>
					{t("landing.problem.manifestoStart")}{" "}
					<span className="text-(--lp-blue-ink)">{t("landing.problem.manifestoQuestion")}</span>{" "}
					{t("landing.problem.manifestoEnd")}
				</p>

				<div className="mt-[4.5rem] grid gap-4 tablet:grid-cols-3">
					{pains.map((pain) => (
						<div key={pain.index} data-fade-up className="border-t border-(--lp-line) pt-5">
							<span className={cn(MONO_CLASS, "text-xs text-(--lp-muted)")}>
								{String(pain.index).padStart(2, "0")}
							</span>
							<h3 className={cn(DISPLAY_CLASS, "my-2 text-xl tracking-[-0.02em]")}>{pain.title}</h3>
							<p className="text-[0.9375rem] text-(--lp-text2)">{pain.text}</p>
						</div>
					))}
				</div>

				<div className="mt-24">
					<div className="flex flex-col justify-between gap-8 tablet:flex-row tablet:items-end">
						<h3 className={cn(DISPLAY_CLASS, "max-w-[20ch] text-[clamp(1.5rem,2.6vw,2.25rem)]/[1.02]")}>
							{t("landing.problem.designsTitle")}
						</h3>
						<p className="max-w-[26rem] text-[0.9375rem] text-(--lp-text2)">{t("landing.problem.designsText")}</p>
					</div>
					<div data-problem="designs" className="mt-8 grid gap-5 tablet:grid-cols-2">
						<DesignCard
							name={t("landing.problem.normalized")}
							version={ECOMMERCE_V1_LABEL}
							schema={ECOMMERCE_V1}
							metrics={ECOMMERCE_V1_METRICS}
							isBest
						/>
						<DesignCard
							name={t("landing.problem.denormalized")}
							version={ECOMMERCE_V2_LABEL}
							schema={ECOMMERCE_V2}
							metrics={ECOMMERCE_V2_METRICS}
							isBest={false}
						/>
					</div>
					<p
						data-fade-up
						className="mx-auto mt-14 max-w-[46rem] text-center font-(family-name:--font-lp-display) text-[clamp(1.25rem,2.2vw,1.75rem)]/[1.02] leading-[1.3] tracking-[-0.02em] text-(--lp-strong)"
					>
						{t("landing.problem.bridgeStart")}{" "}
						<span className="text-(--lp-blue-ink)">{t("landing.problem.bridgeAccent")}</span>.
					</p>
				</div>
			</div>
		</section>
	);
}
