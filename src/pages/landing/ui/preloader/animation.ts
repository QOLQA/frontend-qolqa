import gsap from "gsap";
import { markPageReady } from "../../model/page-ready";

/** Never flash: the preloader stays at least this long */
const MIN_VISIBLE = 1;
/** Never block: leave even if a resource is still loading */
const MAX_WAIT = 4;
const PROGRESS_WAIT = 0.85;
const PROGRESS_DURATION = 1.4;
const PROGRESS_FINISH = 0.35;
const EXIT_DURATION = 0.9;
/** The logo lifts away as the curtain rises */
const LOGO_RISE = 12;

const windowLoaded = () =>
	new Promise<void>((resolve) => {
		if (document.readyState === "complete") resolve();
		else window.addEventListener("load", () => resolve(), { once: true });
	});

const seconds = (value: number) => new Promise<void>((resolve) => setTimeout(resolve, value * 1000));

/** Fills the bar while fonts and page load, then slides the curtain up */
export function createPreloaderAnimation(preloader: HTMLElement) {
	const logo = preloader.querySelector("[data-preloader=logo]");
	const bar = preloader.querySelector("[data-preloader=bar]");
	let active = true;

	const progress = gsap.fromTo(
		bar,
		{ scaleX: 0 },
		{ scaleX: PROGRESS_WAIT, duration: PROGRESS_DURATION, ease: "power2.out" },
	);

	const loaded = Promise.all([document.fonts.ready, windowLoaded(), seconds(MIN_VISIBLE)]);
	Promise.race([loaded, seconds(MAX_WAIT)]).then(() => {
		if (!active) return;
		progress.kill();
		gsap
			.timeline()
			.to(bar, { scaleX: 1, duration: PROGRESS_FINISH, ease: "power2.inOut" })
			.call(markPageReady)
			.to(logo, { y: -LOGO_RISE, opacity: 0, duration: 0.4, ease: "power2.in" }, "<")
			.to(preloader, { yPercent: -100, duration: EXIT_DURATION, ease: "expo.inOut" }, "<0.1")
			.set(preloader, { display: "none" });
	});

	return () => {
		active = false;
	};
}
