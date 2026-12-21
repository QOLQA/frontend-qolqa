"use client";

import { useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import { useLandingTranslation } from "../../model/landing-locale";
import { cn } from "@fsd/shared/lib/classnames";
import { SECTION_IDS } from "../../config/links";
import { BrowserWindow } from "../app-preview/browser-window";
import { DemoComparison } from "../app-preview/demo-comparison";
import { FitStage } from "../app-preview/fit-stage";
import { DISPLAY_CLASS, Eyebrow, Lead, SectionTitle, WRAP_CLASS } from "../primitives/typography";
import { createCompareAnimation } from "./animation";

export function CompareSection() {
	const { t } = useLandingTranslation();
	const rootRef = useRef<HTMLElement>(null);
	const [run, setRun] = useState(0);

	useGSAP(() => {
		if (rootRef.current) {
			createCompareAnimation(rootRef.current, { onPlay: () => setRun((current) => current + 1) });
		}
	}, { scope: rootRef });

	const facts = [
		{ value: "▼ 13%", text: t("landing.compare.fact1Text"), good: true },
		{ value: "100%", text: t("landing.compare.fact2Text"), good: true },
		{ value: t("landing.compare.fact3Value"), text: t("landing.compare.fact3Text"), good: false },
	];

	return (
		<section ref={rootRef} id={SECTION_IDS.versions} className="relative py-24">
			<div className={WRAP_CLASS}>
				<Eyebrow>{t("landing.compare.eyebrow")}</Eyebrow>
				<SectionTitle>{t("landing.compare.title")}</SectionTitle>
				<Lead>{t("landing.compare.lead")}</Lead>

				<div className="mt-12">
					<div data-compare="window" className="mx-auto max-w-[58rem]">
						<BrowserWindow tab={t("landing.compare.tab")}>
							<FitStage mode="width" className="bg-secondary-gray">
								<DemoComparison key={run} />
							</FitStage>
						</BrowserWindow>
					</div>
					<div className="mt-6 grid gap-4 tablet:grid-cols-3">
						{facts.map((fact) => (
							<div key={fact.text} data-fade-up className="rounded-[0.875rem] border border-(--lp-line) bg-(--lp-s1) px-5 py-[1.125rem]">
								<b className={cn(DISPLAY_CLASS, "block text-[1.75rem] tracking-[-0.03em]", fact.good && "text-(--lp-green-ink)")}>
									{fact.value}
								</b>
								<span className="text-[0.8125rem] text-(--lp-text2)">{fact.text}</span>
							</div>
						))}
					</div>
				</div>
			</div>
		</section>
	);
}
