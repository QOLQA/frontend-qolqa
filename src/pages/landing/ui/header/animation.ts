import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const SCROLLED_AFTER = 40;
/** Near the top the header always shows, whatever the direction */
const HIDE_AFTER = 120;
/** Moves the whole header (margin included) above the viewport */
const HIDDEN_Y_PERCENT = -120;
const SLIDE_DURATION = 0.45;
const INTRO_OFFSET = -30;
const INTRO_DURATION = 1;

/**
 * Glass background once the page scrolls; the header slides up out of view
 * while scrolling down and comes back as soon as the scroll goes up.
 */
export function createHeaderAnimation(header: HTMLElement) {
	let hidden = false;

	const setHidden = (value: boolean) => {
		if (value === hidden) return;
		hidden = value;
		gsap.to(header, {
			yPercent: value ? HIDDEN_Y_PERCENT : 0,
			duration: SLIDE_DURATION,
			ease: value ? "power2.in" : "power3.out",
			overwrite: true,
		});
	};

	const update = (scroll: number, direction: number) => {
		header.dataset.scrolled = String(scroll > SCROLLED_AFTER);
		setHidden(direction > 0 && scroll > HIDE_AFTER);
	};

	ScrollTrigger.create({
		start: 0,
		end: "max",
		onUpdate: (trigger) => update(trigger.scroll(), trigger.direction),
		onRefresh: (trigger) => update(trigger.scroll(), 0),
	});

	gsap.from(header.querySelector("[data-header-bar]"), {
		y: INTRO_OFFSET,
		opacity: 0,
		duration: INTRO_DURATION,
		ease: "expo.out",
	});
}
