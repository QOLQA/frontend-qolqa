"use client";

import { useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import { ArrowRight, Check } from "lucide-react";
import { useLandingTranslation } from "../../model/landing-locale";
import { whenPageReady } from "../../model/page-ready";
import { ECOMMERCE_V1, ECOMMERCE_V2 } from "../../config/demo-data";
import {
	ECOMMERCE_V1_LABEL,
	ECOMMERCE_V2_LABEL,
	ECOMMERCE_V2_METRICS,
} from "../../config/demo-metrics";
import { LOGIN_ROUTE, SECTION_IDS } from "../../config/links";
import { BrowserWindow } from "../app-preview/browser-window";
import { DemoAppFrame } from "../app-preview/demo-app-frame";
import { DemoCanvas } from "../app-preview/demo-canvas";
import { DemoMetricsPanel } from "../app-preview/demo-metrics-panel";
import { FitStage } from "../app-preview/fit-stage";
import { LandingButton } from "../primitives/landing-button";
import { DISPLAY_CLASS, DOT_GRID_CLASS, Lead, WRAP_CLASS } from "../primitives/typography";
import { cn } from "@fsd/shared/lib/classnames";
import { createHeroAnimation } from "./animation";

const PROJECT_TITLE = "E-commerce simple";

export function HeroSection() {
	const { t } = useLandingTranslation();
	const rootRef = useRef<HTMLElement>(null);
	const [metricsA, setMetricsA] = useState(ECOMMERCE_V2_METRICS);
	const [metricsB, setMetricsB] = useState(ECOMMERCE_V2_METRICS);

	useGSAP((_context, contextSafe) => {
		const root = rootRef.current;
		if (!root || !contextSafe) return;
		let cleanup: (() => void) | undefined;
		let active = true;
		const start = contextSafe(() => {
			cleanup = createHeroAnimation(root, { onMetricsA: setMetricsA, onMetricsB: setMetricsB });
		});
		whenPageReady().then(() => {
			if (active) start();
		});
		return () => {
			active = false;
			cleanup?.();
		};
	}, { scope: rootRef });

	const meta = [
		t("landing.hero.metaNoInstall"),
		t("landing.hero.metaTutorial"),
		t("landing.hero.metaMetrics"),
	];

	return (
		<section ref={rootRef} className="relative overflow-hidden pt-[8.5rem] pb-20">
			<div className="pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,#000_60%,transparent)]">
				<div className={cn("absolute inset-0 [mask-image:radial-gradient(ellipse_70%_60%_at_50%_35%,#000_30%,transparent_75%)]", DOT_GRID_CLASS)} />
				<div
					data-hero="spot"
					className="absolute top-0 left-0 size-[44rem] rounded-full bg-[radial-gradient(circle,rgba(0,82,204,0.22),transparent_62%)] blur-lg"
				/>
			</div>

			<div className={cn(WRAP_CLASS, "relative grid items-center gap-12 tablet:grid-cols-[minmax(0,0.78fr)_minmax(0,1.22fr)]")}>
				<div>
					<span
						data-hero-reveal
						className="inline-flex items-center gap-2.5 rounded-full border border-(--lp-line) bg-(--lp-glass) py-1.5 pr-3.5 pl-1.5 text-[0.8125rem] text-(--lp-text2) backdrop-blur-sm"
					>
						<b className="rounded-full bg-(--lp-blue) px-2 py-0.5 text-[0.6875rem] font-semibold tracking-[0.04em] text-[#fff] uppercase">
							{t("landing.hero.badgeTag")}
						</b>
						{t("landing.hero.badge")}
					</span>

					<h1 data-hero="title" className={cn(DISPLAY_CLASS, "mt-6 text-[clamp(3rem,5.2vw,4.75rem)]/[1.02]")}>
						{t("landing.hero.titleStart")}{" "}
						<span className="relative inline-block text-(--lp-muted)">
							{t("landing.hero.titleStrike")}
							<i
								data-hero="strike"
								className="absolute top-[54%] -right-[2%] -left-[2%] h-[0.08em] origin-left scale-x-0 rounded-2xl bg-(--lp-red)"
							/>
						</span>
						.<br />
						<span className="text-(--lp-blue-ink) dark:[text-shadow:0_0_2.5rem_rgba(0,82,204,0.55)]">
							{t("landing.hero.titleAccent")}
						</span>{" "}
						{t("landing.hero.titleEnd")}
					</h1>

					<div data-hero-reveal>
						<Lead className="mt-6">{t("landing.hero.lead")}</Lead>
					</div>

					<div data-hero-reveal className="mt-9 flex flex-wrap gap-3">
						<LandingButton href={LOGIN_ROUTE} magnetic>
							{t("landing.hero.ctaPrimary")}
							<ArrowRight />
						</LandingButton>
						<LandingButton href={`#${SECTION_IDS.howItWorks}`} variant="ghost" magnetic>
							{t("landing.hero.ctaSecondary")}
						</LandingButton>
					</div>

					<ul data-hero-reveal className="mt-7 flex flex-wrap gap-5 text-[0.8125rem] text-(--lp-muted)">
						{meta.map((item) => (
							<li key={item} className="inline-flex items-center gap-1.5">
								<Check className="size-3.5 text-(--lp-green-ink)" strokeWidth={2.4} />
								{item}
							</li>
						))}
					</ul>
				</div>

				<div data-hero="window">
					<BrowserWindow
						tab={t("landing.hero.windowTab")}
						overlay={
							<>
								<div
									data-hero="ring"
									className="pointer-events-none absolute top-0 left-0 z-[4] -mt-5 -ml-5 size-10 rounded-full border-2 border-(--lp-blue-ink) opacity-0"
								/>
								<svg
									data-hero="cursor"
									viewBox="0 0 24 24"
									aria-hidden="true"
									className="pointer-events-none absolute top-0 left-0 z-[5] size-5 opacity-0 drop-shadow-[0_0.125rem_0.25rem_rgba(0,0,0,0.5)]"
								>
									<path d="M4 3l7 17 2.5-7L21 10.5z" fill="#fff" stroke="#000" strokeWidth="1.2" strokeLinejoin="round" />
								</svg>
							</>
						}
					>
						<div data-hero="body" className="relative">
							<FitStage mode="width">
								<div data-hero="frame-a">
									<DemoAppFrame
										version={ECOMMERCE_V2_LABEL}
										projectTitle={PROJECT_TITLE}
										activeRail="metrics"
										panel={<DemoMetricsPanel values={metricsA} />}
										canvas={<DemoCanvas schema={ECOMMERCE_V2} />}
									/>
								</div>
							</FitStage>
							<div data-hero="layer-b" className="absolute inset-0 opacity-0">
								<FitStage mode="width">
									<DemoAppFrame
										version={ECOMMERCE_V1_LABEL}
										projectTitle={PROJECT_TITLE}
										activeRail="metrics"
										panel={<DemoMetricsPanel values={metricsB} />}
										canvas={<DemoCanvas schema={ECOMMERCE_V1} />}
									/>
								</FitStage>
							</div>
						</div>
					</BrowserWindow>
				</div>
			</div>
		</section>
	);
}
