"use client";

import { useRef, type ReactNode } from "react";
import { useGSAP } from "@gsap/react";
import { ArrowDown, ArrowUp } from "lucide-react";
import { useLandingTranslation } from "../../model/landing-locale";
import { cn } from "@fsd/shared/lib/classnames";
import { SECTION_IDS } from "../../config/links";
import { DISPLAY_CLASS, Eyebrow, Lead, MONO_CLASS, SectionTitle, WRAP_CLASS } from "../primitives/typography";
import { createMetricsAnimation } from "./animation";

/** Shared look of the illustrations: boxes like collections, accent in the card color */
const ILLUSTRATION_CLASS = cn(
	"mt-6 block w-full overflow-visible",
	"[&_rect]:fill-(--lp-s3) [&_rect]:stroke-(--lp-line)",
	"[&_text]:fill-(--lp-text2) [&_text]:font-(family-name:--font-lp-mono)",
	"[&_.accent-stroke]:fill-none [&_.accent-stroke]:stroke-(--c) [&_.accent-stroke]:[stroke-width:1.6]",
	"[&_.accent-fill]:fill-(--c) [&_rect.accent-fill]:stroke-none",
	"[&_.accent-soft]:fill-[color-mix(in_srgb,var(--c)_16%,transparent)] [&_.accent-soft]:stroke-(--c) [&_.accent-soft]:[stroke-dasharray:3_3]",
);

const SVG_FONT_SIZE = 10;

type Direction = "up" | "down";

function DirectionChip({ direction, children }: { direction: Direction; children: ReactNode }) {
	const Icon = direction === "up" ? ArrowUp : ArrowDown;
	return (
		<span
			className={cn(
				"inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[0.6875rem] font-semibold whitespace-nowrap text-[#fff]",
				direction === "up" ? "bg-(--lp-blue)" : "bg-(--lp-green)",
			)}
		>
			<Icon className="size-3" strokeWidth={2.6} />
			{children}
		</span>
	);
}

interface MetricCardProps {
	title: string;
	text: string;
	direction: Direction;
	chip: string;
	className?: string;
	children?: ReactNode;
}

function MetricCard({ title, text, direction, chip, className, children }: MetricCardProps) {
	return (
		<article
			data-bento-card
			className={cn(
				"relative overflow-hidden rounded-[1.125rem] border border-(--lp-line) bg-(--lp-s1) p-7 [transform-style:preserve-3d]",
				"before:pointer-events-none before:absolute before:inset-0 before:bg-[radial-gradient(28rem_circle_at_var(--mx,50%)_var(--my,0%),color-mix(in_srgb,var(--c)_14%,transparent),transparent_45%)] before:opacity-0 before:transition-opacity before:duration-300 hover:before:opacity-100",
				className,
			)}
		>
			<i data-bento-bar className="absolute top-0 left-0 h-[0.1875rem] w-full origin-left bg-(--c)" />
			<div className="flex items-center justify-between gap-4">
				<h3 className={cn(DISPLAY_CLASS, "text-2xl tracking-[-0.025em]")}>{title}</h3>
				<DirectionChip direction={direction}>{chip}</DirectionChip>
			</div>
			<p className="mt-3 max-w-[30rem] text-[0.9375rem] text-(--lp-text2)">{text}</p>
			{children}
		</article>
	);
}

export function MetricsSection() {
	const { t } = useLandingTranslation();
	const rootRef = useRef<HTMLElement>(null);
	const outOf = t("landing.metrics.completudeOf");

	useGSAP(() => {
		if (!rootRef.current) return;
		return createMetricsAnimation(rootRef.current, { outOf });
	}, { scope: rootRef, dependencies: [outOf] });

	const lower = t("landing.metrics.lowerBetter");
	const answered = t("landing.metrics.completudeAnswered");
	const queries = [
		{ label: t("landing.metrics.query1"), reason: answered },
		{ label: t("landing.metrics.query2"), reason: answered },
		{ label: t("landing.metrics.query3"), reason: t("landing.metrics.completudeMissing") },
	];

	return (
		<section ref={rootRef} id={SECTION_IDS.metrics} className="relative pt-36 pb-24">
			<div className={WRAP_CLASS}>
				<Eyebrow>{t("landing.metrics.eyebrow")}</Eyebrow>
				<SectionTitle>{t("landing.metrics.title")}</SectionTitle>
				<Lead>{t("landing.metrics.lead")}</Lead>

				<div data-bento="grid" className="mt-14 grid auto-rows-[minmax(15rem,auto)] gap-4 tablet:grid-cols-3">
					<MetricCard
						title="Completude"
						text={t("landing.metrics.completudeText")}
						direction="up"
						chip={t("landing.metrics.higherBetter")}
						className="[--c:var(--lp-red)] tablet:row-span-2"
					>
						<div className="relative mx-auto mt-8 size-40">
							<svg viewBox="0 0 100 100" className="size-full -rotate-90" aria-hidden="true">
								<circle cx="50" cy="50" r="40" fill="none" strokeWidth="9" className="stroke-(--lp-track)" />
								<circle
									data-bento="arc"
									cx="50"
									cy="50"
									r="40"
									fill="none"
									strokeWidth="9"
									strokeLinecap="round"
									pathLength={100}
									strokeDasharray="0 100"
									className="stroke-(--lp-red)"
								/>
							</svg>
							<div className="absolute inset-0 grid place-content-center text-center">
								<b className={cn(DISPLAY_CLASS, "text-[1.75rem] font-bold tracking-[-0.03em]")}>
									<span data-bento="percentage">0</span>%
								</b>
								<span data-bento="count" className="text-[0.625rem] tracking-[0.08em] text-(--lp-muted) uppercase">
									0 {outOf} {queries.length}
								</span>
							</div>
						</div>
						<div className="mt-6 flex flex-col gap-2">
							{queries.map((query) => (
								<div
									key={query.label}
									data-query-row
									className="group/row flex items-center gap-2.5 rounded-lg border border-(--lp-line) bg-(--lp-s3) px-3 py-2 text-[0.8125rem] text-(--lp-text) data-[state=miss]:border-[color-mix(in_srgb,var(--lp-red)_55%,var(--lp-line))]"
								>
									<i className="size-4 flex-none rounded-full border border-(--lp-line) group-data-[state=miss]/row:border-(--lp-red) group-data-[state=ok]/row:border-(--lp-green) group-data-[state=ok]/row:bg-(--lp-green)" />
									<span className="flex flex-col">
										{query.label}
										<span
											className={cn(
												MONO_CLASS,
												"text-[0.6875rem] opacity-0 transition-opacity group-data-[state]/row:opacity-100",
												"group-data-[state=miss]/row:text-(--lp-red) group-data-[state=ok]/row:text-(--lp-green)",
											)}
										>
											{query.reason}
										</span>
									</span>
								</div>
							))}
						</div>
					</MetricCard>

					<MetricCard
						title="Access Pattern"
						text={t("landing.metrics.accessPatternText")}
						direction="down"
						chip={lower}
						className="[--c:var(--lp-blue)]"
					>
						<svg className={ILLUSTRATION_CLASS} viewBox="0 0 300 112" fontSize={SVG_FONT_SIZE} aria-hidden="true">
							<rect x="4" y="6" width="84" height="80" rx="6" />
							<text x="12" y="22">orders</text>
							<rect data-bento="ap-level" className="accent-soft" x="14" y="30" width="64" height="48" rx="5" />
							<text x="20" y="46">items</text>
							<rect data-bento="ap-level" className="accent-soft" x="22" y="52" width="48" height="20" rx="4" />
							<text x="28" y="66">opts</text>
							<rect x="206" y="26" width="90" height="40" rx="6" />
							<text x="216" y="50">products</text>
							<path data-bento="ap-path" className="accent-stroke" d="M88 46 C 140 46, 150 46, 206 46" />
							<circle data-bento="ap-dot" className="accent-fill" cx="147" cy="46" r="3" />
							<text x="98" y="36">{t("landing.metrics.accessPatternRelation")}</text>
							<text x="4" y="106">{t("landing.metrics.accessPatternFormula")}</text>
						</svg>
					</MetricCard>

					<MetricCard
						title="Recovery Cost"
						text={t("landing.metrics.recoveryCostText")}
						direction="down"
						chip={lower}
						className="[--c:var(--lp-green)]"
					>
						<svg className={ILLUSTRATION_CLASS} viewBox="0 0 300 92" fontSize={SVG_FONT_SIZE} aria-hidden="true">
							<rect x="4" y="4" width="120" height="84" rx="6" />
							<rect data-bento="rc-line" className="accent-fill opacity-90" x="14" y="14" width="80" height="8" rx="3" />
							<rect data-bento="rc-line" className="accent-fill opacity-75" x="14" y="28" width="96" height="8" rx="3" />
							<rect data-bento="rc-line" className="accent-fill opacity-60" x="14" y="42" width="64" height="8" rx="3" />
							<rect data-bento="rc-line" className="accent-soft" x="14" y="56" width="96" height="24" rx="4" />
							<text x="150" y="30">{t("landing.metrics.recoveryAttributes")}</text>
							<text x="150" y="52">{t("landing.metrics.recoveryStructures")}</text>
							<text x="150" y="74">{t("landing.metrics.recoveryAccess")}</text>
						</svg>
					</MetricCard>

					<MetricCard
						title="Redundancy"
						text={t("landing.metrics.redundancyText")}
						direction="down"
						chip={lower}
						className="[--c:var(--lp-purple)]"
					>
						<svg className={ILLUSTRATION_CLASS} viewBox="0 0 300 92" fontSize={SVG_FONT_SIZE} aria-hidden="true">
							<rect x="4" y="6" width="124" height="80" rx="6" />
							<text x="14" y="24">customers</text>
							<text x="14" y="42">name</text>
							<rect data-bento="rd-hit" className="accent-soft" x="12" y="52" width="108" height="26" rx="4" />
							<text x="20" y="69">orders</text>
							<rect data-bento="rd-hit" className="accent-soft" x="196" y="6" width="100" height="40" rx="6" />
							<text x="206" y="30">orders</text>
							<path className="accent-stroke" d="M120 65 C 160 65, 160 26, 196 26" strokeDasharray="4 4" />
							<text x="196" y="68">{t("landing.metrics.redundancyCount")}</text>
						</svg>
					</MetricCard>

					<MetricCard
						title={t("landing.metrics.totalTitle")}
						text={t("landing.metrics.totalText")}
						direction="down"
						chip={lower}
						className="flex flex-col [--c:var(--lp-blue)]"
					>
						<div className={cn(MONO_CLASS, "mt-auto flex flex-wrap items-center gap-3 pt-6 text-base text-(--lp-text)")}>
							<span className="rounded-lg bg-(--lp-blue) px-3 py-1.5 text-[#fff]">AP</span>+
							<span className="rounded-lg bg-(--lp-green) px-3 py-1.5 text-[#fff]">RC</span>+
							<span className="rounded-lg bg-(--lp-purple) px-3 py-1.5 text-[#fff]">RD</span>=
							<span data-bento="total" className={cn(DISPLAY_CLASS, "text-[1.75rem] font-bold")}>
								0.00
							</span>
						</div>
					</MetricCard>
				</div>
			</div>
		</section>
	);
}
