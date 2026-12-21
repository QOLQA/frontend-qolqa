"use client";

import { cn } from "@fsd/shared/lib/classnames";
import { LANDING_LOCALES, useLandingLocale, useLandingTranslation } from "../../model/landing-locale";
import { MONO_CLASS } from "../primitives/typography";

/** ES / EN segmented switch; the active language is highlighted */
export function LanguageSwitch() {
	const { locale, setLocale } = useLandingLocale();
	const { t } = useLandingTranslation();

	return (
		<div
			role="group"
			aria-label={t("landing.nav.language")}
			className={cn(MONO_CLASS, "flex h-10 items-center gap-0.5 rounded-[0.625rem] border border-(--lp-line) p-1 text-xs")}
		>
			{LANDING_LOCALES.map((option) => (
				<button
					key={option}
					type="button"
					lang={option}
					aria-pressed={option === locale}
					onClick={() => setLocale(option)}
					className="h-full cursor-pointer rounded-md px-2.5 text-(--lp-muted) uppercase transition-colors hover:text-(--lp-strong) aria-pressed:bg-(--lp-s4) aria-pressed:text-(--lp-strong)"
				>
					{option}
				</button>
			))}
		</div>
	);
}
