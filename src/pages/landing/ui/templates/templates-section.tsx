"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { useLandingTranslation } from "../../model/landing-locale";
import { cn } from "@fsd/shared/lib/classnames";
import { DEMO_TEMPLATES, TEMPLATE_STACK_POSITIONS, type DemoSchema, type DemoTemplate } from "../../config/demo-data";
import { LOGIN_ROUTE, SECTION_IDS } from "../../config/links";
import { DemoCanvas } from "../app-preview/demo-canvas";
import { FitStage } from "../app-preview/fit-stage";
import { LandingButton } from "../primitives/landing-button";
import { DISPLAY_CLASS, Eyebrow, MONO_CLASS, SectionTitle, WRAP_CLASS } from "../primitives/typography";
import { createTemplatesAnimation } from "./animation";

const toStack = (template: DemoTemplate): DemoSchema => ({
	nodes: template.tables.map((table, index) => ({
		table,
		positionClassName: TEMPLATE_STACK_POSITIONS[index] ?? "left-0 top-0",
	})),
	edges: [],
});

export function TemplatesSection() {
	const { t } = useLandingTranslation();
	const rootRef = useRef<HTMLElement>(null);

	useGSAP(() => {
		if (!rootRef.current) return;
		return createTemplatesAnimation(rootRef.current);
	}, { scope: rootRef });

	return (
		<section
			ref={rootRef}
			id={SECTION_IDS.templates}
			className="relative flex flex-col justify-center overflow-hidden py-16 tablet:h-screen tablet:py-0"
		>
			<div className={WRAP_CLASS}>
				<Eyebrow>{t("landing.templates.eyebrow")}</Eyebrow>
				<SectionTitle>{t("landing.templates.title")}</SectionTitle>
			</div>

			<div
				data-templates="track"
				className="mt-10 flex gap-5 overflow-x-auto pl-[max(1.5rem,(100vw-76rem)/2)] will-change-transform [scrollbar-width:none] tablet:overflow-visible"
			>
				{DEMO_TEMPLATES.map((template) => (
					<div
						key={template.slug}
						data-template-card
						className="w-[min(34rem,85vw)] flex-none overflow-hidden rounded-[1.125rem] border border-(--lp-line) bg-(--lp-s1)"
					>
						<div inert>
							<FitStage paddingRem={1.5} className="aspect-[980/660] border-b border-(--lp-line) bg-(--lp-s2)">
								<DemoCanvas schema={toStack(template)} elevated />
							</FitStage>
						</div>
						<div className="px-[1.375rem] pt-[1.125rem] pb-[1.375rem]">
							<h3 className={cn(DISPLAY_CLASS, "flex items-center gap-2 text-[1.375rem] tracking-[-0.02em]")}>
								{template.name}
								{template.recommended && (
									<em className="rounded-md bg-(--lp-blue) px-2 py-0.5 font-OpenSans text-[0.625rem] font-bold tracking-[0.04em] text-[#fff] not-italic">
										{t("landing.templates.recommended")}
									</em>
								)}
							</h3>
							<p className="mt-1 text-sm text-(--lp-text2)">{template.description}</p>
							<div className={cn(MONO_CLASS, "mt-3 text-xs text-(--lp-muted)")}>
								{template.versionCount} {t("landing.templates.versions")} · {template.queryCount}{" "}
								{t("landing.templates.queries")}
							</div>
						</div>
					</div>
				))}
				<div className="flex w-[min(24rem,85vw)] flex-none flex-col justify-center rounded-[1.125rem] border border-(--lp-line) bg-[linear-gradient(160deg,color-mix(in_srgb,var(--lp-blue)_22%,var(--lp-s1)),var(--lp-s1))] p-8">
					<h3 className={cn(DISPLAY_CLASS, "text-[1.75rem]")}>{t("landing.templates.ctaTitle")}</h3>
					<p className="mt-3 mb-6 text-(--lp-text2)">{t("landing.templates.ctaText")}</p>
					<LandingButton href={LOGIN_ROUTE} className="self-start">
						{t("landing.templates.ctaButton")}
					</LandingButton>
				</div>
			</div>

			<div className={WRAP_CLASS}>
				<div className="mt-10 hidden h-0.5 overflow-hidden rounded-2xl bg-(--lp-line) tablet:block">
					<i data-templates="progress" className="block h-full origin-left scale-x-0 bg-(--lp-blue-ink)" />
				</div>
			</div>
		</section>
	);
}
