import gsap from "gsap";

const HEART_SCALE = 1.25;
const HEART_BEAT = 0.35;
const HEART_PAUSE = 1.2;

export function createFooterAnimation(root: HTMLElement) {
	gsap.to(root.querySelector("[data-footer=heart]"), {
		scale: HEART_SCALE,
		duration: HEART_BEAT,
		repeat: -1,
		yoyo: true,
		repeatDelay: HEART_PAUSE,
		ease: "power1.inOut",
	});
}
