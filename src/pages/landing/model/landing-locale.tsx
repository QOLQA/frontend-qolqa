"use client";

import { createContext, Fragment, useContext, useEffect, useSyncExternalStore, type ReactNode } from "react";
import { defaultLocale, type Locale } from "@fsd/shared/i18n";
import { useTranslation } from "@fsd/shared/i18n/use-translation";

const STORAGE_KEY = "landing-locale";
const LOCALES: readonly Locale[] = ["es", "en"];

interface LandingLocaleValue {
	locale: Locale;
	setLocale: (locale: Locale) => void;
}

const LandingLocaleContext = createContext<LandingLocaleValue>({
	locale: defaultLocale,
	setLocale: () => {},
});

const isLocale = (value: string | null): value is Locale =>
	value !== null && (LOCALES as readonly string[]).includes(value);

/** The saved choice, or the browser language when there is none */
function initialLocale(): Locale {
	const saved = window.localStorage.getItem(STORAGE_KEY);
	if (isLocale(saved)) return saved;
	const browser = window.navigator.language.slice(0, 2);
	return isLocale(browser) ? browser : defaultLocale;
}

const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
	listeners.add(listener);
	window.addEventListener("storage", listener);
	return () => {
		listeners.delete(listener);
		window.removeEventListener("storage", listener);
	};
}

function saveLocale(locale: Locale) {
	window.localStorage.setItem(STORAGE_KEY, locale);
	listeners.forEach((listener) => listener());
}

/**
 * Language of the landing page only (the app keeps its own default).
 * The tree remounts on change so the split titles and scroll animations are
 * rebuilt over the new text.
 */
export function LandingLocaleProvider({ children }: { children: ReactNode }) {
	const locale = useSyncExternalStore(subscribe, initialLocale, () => defaultLocale);

	useEffect(() => {
		document.documentElement.lang = locale;
	}, [locale]);

	return (
		<LandingLocaleContext.Provider value={{ locale, setLocale: saveLocale }}>
			<Fragment key={locale}>{children}</Fragment>
		</LandingLocaleContext.Provider>
	);
}

export function useLandingLocale() {
	return useContext(LandingLocaleContext);
}

export function useLandingTranslation() {
	const { locale } = useLandingLocale();
	return useTranslation(locale);
}

export { LOCALES as LANDING_LOCALES };
