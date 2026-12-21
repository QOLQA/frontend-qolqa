import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { buildCanvasTimeline } from "../../lib/motion";

gsap.registerPlugin(ScrollTrigger);

const PIN_MEDIA = "(min-width: 52.125rem)";
const MIN_SIDE = 24;
const WRAP_WIDTH = 1216;
const SCRUB = 0.6;
const CARD_STAGGER = 0.15;

/** On wide screens the section pins and the cards travel sideways with the scroll */
export function createTemplatesAnimation(root: HTMLElement) {
	const track = root.querySelector<HTMLElement>("[data-templates=track]");
	const progress = root.querySelector("[data-templates=progress]");
	if (!track) return;

	const media = gsap.matchMedia();
	media.add(PIN_MEDIA, () => {
		const distance = () =>
			track.scrollWidth - window.innerWidth + Math.max(MIN_SIDE, (window.innerWidth - WRAP_WIDTH) / 2);

		gsap.to(track, {
			x: () => -distance(),
			ease: "none",
			scrollTrigger: {
				trigger: root,
				start: "top top",
				end: () => `+=${distance()}`,
				pin: true,
				scrub: SCRUB,
				invalidateOnRefresh: true,
				onUpdate: (trigger) => gsap.set(progress, { scaleX: trigger.progress }),
			},
		});
	});

	ScrollTrigger.create({
		trigger: root,
		start: "top 60%",
		once: true,
		onEnter: () => {
			root.querySelectorAll("[data-template-card]").forEach((card, index) =>
				buildCanvasTimeline(card, { delay: index * CARD_STAGGER }),
			);
		},
	});

	return () => media.revert();
}
