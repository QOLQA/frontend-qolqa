import { cn } from "@fsd/shared/lib/classnames";
import { displayFont, monoFont } from "../config/fonts";
import { LandingLocaleProvider } from "../model/landing-locale";
import { AcademicSection } from "./academic/academic-section";
import { CompareSection } from "./compare/compare-section";
import { FinalCtaSection } from "./final-cta/final-cta-section";
import { LandingFooter } from "./footer/landing-footer";
import { LandingHeader } from "./header/landing-header";
import { HeroSection } from "./hero/hero-section";
import { HowItWorksSection } from "./how-it-works/how-it-works-section";
import styles from "./landing-theme.module.css";
import { MetricsSection } from "./metrics/metrics-section";
import { LandingPreloader } from "./preloader/landing-preloader";
import { ProblemSection } from "./problem/problem-section";
import { SmoothScrollProvider } from "./smooth-scroll-provider";
import { TemplatesSection } from "./templates/templates-section";

export function LandingPage() {
	return (
		<SmoothScrollProvider>
			<div
				className={cn(
					styles.theme,
					displayFont.variable,
					monoFont.variable,
					"relative min-h-screen overflow-x-clip bg-(--lp-bg) leading-[1.6] text-(--lp-text2) transition-colors duration-300",
				)}
			>
				<LandingPreloader />
				<LandingLocaleProvider>
					<LandingHeader />
					<main id="top">
						<HeroSection />
						<ProblemSection />
						<HowItWorksSection />
						<MetricsSection />
						<CompareSection />
						<TemplatesSection />
						<AcademicSection />
						<FinalCtaSection />
					</main>
					<LandingFooter />
				</LandingLocaleProvider>
			</div>
		</SmoothScrollProvider>
	);
}
