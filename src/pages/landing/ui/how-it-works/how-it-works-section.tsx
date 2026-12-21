"use client";

import { useRef, useState, type ReactNode } from "react";
import { useGSAP } from "@gsap/react";
import { useLandingTranslation } from "../../model/landing-locale";
import { cn } from "@fsd/shared/lib/classnames";
import { DEMO_QUERIES, ECOMMERCE_V2 } from "../../config/demo-data";
import {
	ECOMMERCE_V2_LABEL,
	ECOMMERCE_V2_METRICS,
	EMPTY_METRICS,
} from "../../config/demo-metrics";
import { SECTION_IDS } from "../../config/links";
import { tweenValues } from "../../lib/motion";
import { BrowserWindow } from "../app-preview/browser-window";
import { DemoAppFrame, type DemoRailItem } from "../app-preview/demo-app-frame";
import { DemoCanvas } from "../app-preview/demo-canvas";
import { DemoComparison } from "../app-preview/demo-comparison";
import { DemoMetricsPanel } from "../app-preview/demo-metrics-panel";
import { DemoQueriesPanel } from "../app-preview/demo-queries-panel";
import { FitStage } from "../app-preview/fit-stage";
import { DISPLAY_CLASS, Eyebrow, Lead, MONO_CLASS, SectionTitle, WRAP_CLASS } from "../primitives/typography";
import { createHowAnimation, type HowScene } from "./animation";

const PROJECT_TITLE = "E-commerce simple";
const METRICS_DURATION = 1.4;

const CARD_CLASS: Record<HowScene, string> = {
	model: "tablet:top-24 [--c:var(--lp-blue-ink)]",
	ask: "tablet:top-28 [--c:var(--lp-green-ink)]",
	measure: "tablet:top-32 [--c:var(--lp-red-ink)]",
	compare: "tablet:top-36 mb-0 [--c:var(--lp-purple-ink)]",
};

function ModelingScreen({ rail, panel }: { rail: DemoRailItem; panel?: ReactNode }) {
	return (
		<FitStage mode="width">
			<DemoAppFrame
				version={ECOMMERCE_V2_LABEL}
				projectTitle={PROJECT_TITLE}
				activeRail={rail}
				panel={panel}
				canvas={<DemoCanvas schema={ECOMMERCE_V2} />}
			/>
		</FitStage>
	);
}

export function HowItWorksSection() {
	const { t } = useLandingTranslation();
	const rootRef = useRef<HTMLElement>(null);
	const [metrics, setMetrics] = useState(ECOMMERCE_V2_METRICS);
	const [comparisonRun, setComparisonRun] = useState(0);

	useGSAP(() => {
		if (!rootRef.current) return;
		createHowAnimation(rootRef.current, {
			onScene: (scene) => {
				if (scene === "measure") tweenValues(EMPTY_METRICS, ECOMMERCE_V2_METRICS, setMetrics, METRICS_DURATION);
				if (scene === "compare") setComparisonRun((run) => run + 1);
			},
		});
	}, { scope: rootRef });

	const steps: { scene: HowScene; screen: ReactNode }[] = [
		{ scene: "model", screen: <ModelingScreen rail="database" /> },
		{ scene: "ask", screen: <ModelingScreen rail="queries" panel={<DemoQueriesPanel queries={DEMO_QUERIES} />} /> },
		{ scene: "measure", screen: <ModelingScreen rail="metrics" panel={<DemoMetricsPanel values={metrics} />} /> },
		{
			scene: "compare",
			screen: (
				<FitStage className="aspect-[1440/1000] bg-secondary-gray">
					<DemoComparison key={comparisonRun} />
				</FitStage>
			),
		},
	];

	return (
		<section ref={rootRef} id={SECTION_IDS.howItWorks} className="relative pt-32 pb-16">
			<div className={WRAP_CLASS}>
				<div className="flex flex-col justify-between gap-8 tablet:flex-row tablet:items-end">
					<div>
						<Eyebrow>{t("landing.how.eyebrow")}</Eyebrow>
						<SectionTitle>{t("landing.how.title")}</SectionTitle>
					</div>
					<Lead className="mt-0 max-w-[24rem]">{t("landing.how.lead")}</Lead>
				</div>

				<div className="mt-14">
					{steps.map(({ scene, screen }, index) => (
						<article
							key={scene}
							data-how-card
							data-scene={scene}
							className={cn(
								"relative mb-12 grid origin-top items-center gap-12 overflow-hidden rounded-3xl border border-(--lp-line) bg-(--lp-s1) p-10 shadow-(--lp-card-shadow) tablet:sticky tablet:h-[calc(100vh-8rem)] tablet:min-h-[30rem] tablet:grid-cols-[minmax(0,0.62fr)_minmax(0,1.38fr)]",
								"before:pointer-events-none before:absolute before:inset-0 before:bg-[radial-gradient(40rem_circle_at_0%_0%,color-mix(in_srgb,var(--c)_16%,transparent),transparent_55%)]",
								CARD_CLASS[scene],
							)}
						>
							<div className="relative">
								<div data-how-text className={cn(DISPLAY_CLASS, "text-[clamp(4rem,8vw,7.5rem)]/[1.02] leading-[0.9] tracking-[-0.06em] text-(--c)")}>
									{String(index + 1).padStart(2, "0")}
								</div>
								<h3 data-how-text className={cn(DISPLAY_CLASS, "mt-5 text-[clamp(2rem,3.2vw,3rem)]/[1.02]")}>
									{t(`landing.how.${scene}Title`)}
								</h3>
								<p data-how-text className="mt-4 max-w-[26rem] text-[1.0625rem] text-(--lp-text2)">
									{t(`landing.how.${scene}Text`)}
								</p>
								<div data-how-text className="mt-7 flex flex-wrap gap-2">
									{t(`landing.how.${scene}Meta`).split("|").map((chip) => (
										<span
											key={chip}
											className={cn(MONO_CLASS, "rounded-lg border border-(--lp-line) bg-(--lp-s2) px-2.5 py-[0.3125rem] text-xs text-(--lp-text2)")}
										>
											{chip}
										</span>
									))}
								</div>
							</div>
							<BrowserWindow
								tab={t(`landing.how.${scene}Tab`)}
								className="w-full justify-self-end tablet:w-[min(100%,calc((100vh-15.25rem)*1.42))]"
							>
								{screen}
							</BrowserWindow>
						</article>
					))}
				</div>
			</div>
		</section>
	);
}
