"use client";

import Link from "next/link";
import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { Logo } from "@fsd/shared/ui/icons";
import { useLandingTranslation } from "../../model/landing-locale";
import { cn } from "@fsd/shared/lib/classnames";
import { DONATION_URL, LOGIN_ROUTE, SECTION_IDS } from "../../config/links";
import { MONO_CLASS, WRAP_CLASS } from "../primitives/typography";
import { createFooterAnimation } from "./animation";

const HEADING_CLASS = cn(MONO_CLASS, "mb-3.5 text-xs font-medium tracking-[0.08em] text-(--lp-muted) uppercase");
const FOOTER_YEAR = 2026;

export function LandingFooter() {
	const { t } = useLandingTranslation();
	const rootRef = useRef<HTMLElement>(null);

	useGSAP(() => {
		if (rootRef.current) createFooterAnimation(rootRef.current);
	}, { scope: rootRef });

	const productLinks = [
		{ id: SECTION_IDS.howItWorks, label: t("landing.nav.howItWorks") },
		{ id: SECTION_IDS.metrics, label: t("landing.nav.metrics") },
		{ id: SECTION_IDS.templates, label: t("landing.nav.templates") },
	];

	return (
		<footer ref={rootRef} className="border-t border-(--lp-line) pt-14 pb-10 text-sm">
			<div className={WRAP_CLASS}>
				<div className="grid gap-8 tablet:grid-cols-[minmax(0,1.4fr)_repeat(2,minmax(0,0.6fr))]">
					<div>
						<Logo className="h-6 w-auto text-(--lp-blue-ink)" />
						<p className="mt-4 max-w-[22rem] text-(--lp-text2)">{t("landing.footer.description")}</p>
					</div>
					<div>
						<h5 className={HEADING_CLASS}>{t("landing.footer.product")}</h5>
						<ul className="flex flex-col gap-2 text-(--lp-text2)">
							{productLinks.map((link) => (
								<li key={link.id}>
									<a href={`#${link.id}`} className="hover:text-(--lp-strong)">
										{link.label}
									</a>
								</li>
							))}
						</ul>
					</div>
					<div>
						<h5 className={HEADING_CLASS}>{t("landing.footer.account")}</h5>
						<ul className="flex flex-col gap-2 text-(--lp-text2)">
							<li>
								<Link href={LOGIN_ROUTE} className="hover:text-(--lp-strong)">
									{t("landing.nav.login")}
								</Link>
							</li>
						</ul>
					</div>
				</div>

				<div className="mt-12 flex flex-col justify-between gap-4 border-t border-(--lp-line-soft) pt-6 text-[0.8125rem] text-(--lp-muted) tablet:flex-row tablet:items-center">
					<span>© {FOOTER_YEAR} Qolqa</span>
					<span className="inline-flex items-center gap-2 text-(--lp-text2)">
						<span data-footer="heart" aria-hidden="true" className="inline-block text-(--lp-red)">
							♥
						</span>
						{t("landing.footer.supportStart")}{" "}
						<a
							href={DONATION_URL}
							target="_blank"
							rel="noopener noreferrer"
							className="border-b border-(--lp-line) pb-px text-(--lp-text) transition-colors hover:border-(--lp-blue-ink) hover:text-(--lp-blue-ink)"
						>
							{t("landing.footer.supportLink")}
						</a>
						.
					</span>
				</div>
			</div>
		</footer>
	);
}
