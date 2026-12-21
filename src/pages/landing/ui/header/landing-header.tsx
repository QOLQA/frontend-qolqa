"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { Logo } from "@fsd/shared/ui/icons";
import { ThemeToggle } from "@fsd/shared/ui/theme-toggle";
import { useLandingTranslation } from "../../model/landing-locale";
import { LOGIN_ROUTE, SECTION_IDS } from "../../config/links";
import { LandingButton } from "../primitives/landing-button";
import { createHeaderAnimation } from "./animation";
import { LanguageSwitch } from "./language-switch";

export function LandingHeader() {
	const { t } = useLandingTranslation();
	const headerRef = useRef<HTMLElement>(null);

	useGSAP(() => {
		if (headerRef.current) createHeaderAnimation(headerRef.current);
	}, { scope: headerRef });

	const links = [
		{ id: SECTION_IDS.problem, label: t("landing.nav.problem") },
		{ id: SECTION_IDS.howItWorks, label: t("landing.nav.howItWorks") },
		{ id: SECTION_IDS.metrics, label: t("landing.nav.metrics") },
		{ id: SECTION_IDS.templates, label: t("landing.nav.templates") },
	];

	return (
		<header ref={headerRef} data-scrolled="false" className="group/header fixed inset-x-0 top-0 z-50">
			<div
				data-header-bar
				className="mx-auto mt-3.5 flex h-14 w-[min(76rem,100%-2rem)] items-center gap-8 rounded-[0.875rem] border border-transparent pr-3 pl-5 transition-colors duration-300 group-data-[scrolled=true]/header:border-(--lp-line) group-data-[scrolled=true]/header:bg-(--lp-glass) group-data-[scrolled=true]/header:backdrop-blur-lg group-data-[scrolled=true]/header:backdrop-saturate-150"
			>
				<a href="#top" aria-label={t("landing.nav.home")}>
					<Logo className="h-6 w-auto text-(--lp-blue-ink)" />
				</a>
				<nav className="hidden gap-7 text-sm text-(--lp-text2) tablet:flex">
					{links.map((link) => (
						<a key={link.id} href={`#${link.id}`} className="transition-colors hover:text-(--lp-strong)">
							{link.label}
						</a>
					))}
				</nav>
				<div className="ml-auto flex items-center gap-2">
					<LanguageSwitch />
					<ThemeToggle className="size-10 rounded-[0.625rem] border border-(--lp-line) text-(--lp-text2) hover:text-(--lp-strong)" />
					<LandingButton href={LOGIN_ROUTE} variant="ghost" size="sm">
						{t("landing.nav.login")}
					</LandingButton>
				</div>
			</div>
		</header>
	);
}
