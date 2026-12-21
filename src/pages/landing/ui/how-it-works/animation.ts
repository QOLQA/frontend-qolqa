import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { buildCanvasTimeline } from "../../lib/motion";

gsap.registerPlugin(ScrollTrigger);

const CARD_SHRINK = 0.06;
const CARD_DIM = 0.4;
const SCENE_START = "top 70%";
const TEXT_START = "top 75%";
const STACK_START = "top 75%";
const STACK_END = "top 15%";
const BADGE_DELAY = 0.3;
const BADGE_STAGGER = 0.15;

export type HowScene = "model" | "ask" | "measure" | "compare";

interface HowAnimationOptions {
	/** The React side of a scene (metrics count, statistics remount) */
	onScene: (scene: HowScene) => void;
}

function playScene(card: HTMLElement, options: HowAnimationOptions) {
	const scene = card.dataset.scene as HowScene;
	if (scene === "model") buildCanvasTimeline(card);
	if (scene === "ask") {
		gsap.fromTo(card.querySelectorAll("[data-demo-query] [title]"), { scale: 0.6, opacity: 0 }, {
			scale: 1,
			opacity: 1,
			duration: 0.4,
			stagger: BADGE_STAGGER,
			delay: BADGE_DELAY,
			ease: "back.out(2.4)",
			transformOrigin: "0 50%",
		});
	}
	options.onScene(scene);
}

/** Sticky cards: each one plays its scene on enter, the previous ones shrink and dim */
export function createHowAnimation(root: HTMLElement, options: HowAnimationOptions) {
	const cards = gsap.utils.toArray<HTMLElement>("[data-how-card]", root);

	cards.forEach((card, index) => {
		ScrollTrigger.create({
			trigger: card,
			start: SCENE_START,
			onEnter: () => playScene(card, options),
			onEnterBack: () => playScene(card, options),
		});

		gsap.from(card.querySelectorAll("[data-how-text]"), {
			y: 40,
			opacity: 0,
			duration: 0.9,
			stagger: 0.08,
			ease: "expo.out",
			scrollTrigger: { trigger: card, start: TEXT_START },
		});

		const next = cards[index + 1];
		if (!next) return;
		const depth = cards.length - 1 - index;
		gsap.fromTo(
			card,
			{ scale: 1, filter: "brightness(1)" },
			{
				scale: 1 - (CARD_SHRINK * depth) / 2 - CARD_SHRINK / 2,
				filter: `brightness(${1 - CARD_DIM})`,
				ease: "none",
				immediateRender: false,
				scrollTrigger: { trigger: next, start: STACK_START, end: STACK_END, scrub: true },
			},
		);
	});
}
