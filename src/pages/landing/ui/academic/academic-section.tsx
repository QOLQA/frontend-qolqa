"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { ArrowUpRight, FileDown } from "lucide-react";
import { useLandingTranslation } from "../../model/landing-locale";
import { cn } from "@fsd/shared/lib/classnames";
import { METRICS_ARTICLE } from "../../config/article";
import { SECTION_IDS } from "../../config/links";
import { DISPLAY_CLASS, Eyebrow, Lead, MONO_CLASS, SectionTitle, WRAP_CLASS } from "../primitives/typography";
import { createAcademicAnimation } from "./animation";

const LINK_CLASS =
	"inline-flex items-center gap-1.5 rounded-lg border border-(--lp-line) bg-(--lp-s2) px-3 py-2 text-sm text-(--lp-text) transition-colors hover:border-(--lp-blue-ink) hover:text-(--lp-blue-ink) [&_svg]:size-4";

export function AcademicSection() {
	const { t } = useLandingTranslation();
	const rootRef = useRef<HTMLElement>(null);

	useGSAP(() => {
		if (rootRef.current) createAcademicAnimation(rootRef.current);
	}, { scope: rootRef });

	const items = [1, 2, 3].map((index) => ({
		index,
		title: t(`landing.academic.item${index}Title`),
		text: t(`landing.academic.item${index}Text`),
	}));

	return (
		<section ref={rootRef} id={SECTION_IDS.academic} className="relative pt-32 pb-24">
			<div className={cn(WRAP_CLASS, "grid items-start gap-16 tablet:grid-cols-2")}>
				<div>
					<Eyebrow>{t("landing.academic.eyebrow")}</Eyebrow>
					<SectionTitle>{t("landing.academic.title")}</SectionTitle>
					<Lead>{t("landing.academic.lead")}</Lead>

					<figure data-fade-up className="mt-8 rounded-2xl border border-(--lp-line) bg-(--lp-s1) p-6">
						<blockquote className={cn(DISPLAY_CLASS, "text-xl leading-[1.25] tracking-[-0.02em]")}>
							«{METRICS_ARTICLE.title}»
						</blockquote>
						<figcaption className="mt-4 text-sm text-(--lp-text2)">
							{METRICS_ARTICLE.authors.join(" · ")}
							<span className="mt-1 block text-(--lp-muted)">
								{t("landing.academic.published")} {METRICS_ARTICLE.venue} · {t("landing.academic.pages")}{" "}
								{METRICS_ARTICLE.pages}
							</span>
						</figcaption>
						<div className="mt-5 flex flex-wrap items-center gap-2">
							<a className={LINK_CLASS} href={METRICS_ARTICLE.articleUrl} target="_blank" rel="noopener noreferrer">
								{t("landing.academic.readArticle")}
								<ArrowUpRight />
							</a>
							<a className={LINK_CLASS} href={METRICS_ARTICLE.pdfUrl} target="_blank" rel="noopener noreferrer">
								{t("landing.academic.downloadPdf")}
								<FileDown />
							</a>
							<a
								className={cn(MONO_CLASS, "px-1 text-xs text-(--lp-muted) underline-offset-4 hover:text-(--lp-blue-ink) hover:underline")}
								href={METRICS_ARTICLE.doiUrl}
								target="_blank"
								rel="noopener noreferrer"
							>
								DOI {METRICS_ARTICLE.doi}
							</a>
						</div>
					</figure>
				</div>

				<div>
					{items.map((item) => (
						<div key={item.index} data-fade-up className="grid grid-cols-[3rem_1fr] gap-4 border-t border-(--lp-line) py-6">
							<span className={cn(MONO_CLASS, "pt-1 text-xs text-(--lp-blue-ink)")}>
								{String(item.index).padStart(2, "0")}
							</span>
							<div>
								<h3 className={cn(DISPLAY_CLASS, "text-lg tracking-[-0.015em]")}>{item.title}</h3>
								<p className="mt-1 text-[0.9375rem] text-(--lp-text2)">{item.text}</p>
							</div>
						</div>
					))}
				</div>
			</div>
		</section>
	);
}
