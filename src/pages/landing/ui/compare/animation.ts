import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { fadeUpChildren } from "../../lib/fade-up";

gsap.registerPlugin(ScrollTrigger);

const WINDOW_RISE = 60;
const PLAY_START = "top 65%";

/** The statistics window rises; `onPlay` remounts it so its charts animate in view */
export function createCompareAnimation(root: HTMLElement, { onPlay }: { onPlay: () => void }) {
	const win = root.querySelector("[data-compare=window]");
	if (!win) return;

	gsap.from(win, {
		y: WINDOW_RISE,
		opacity: 0,
		duration: 1.1,
		ease: "expo.out",
		scrollTrigger: { trigger: win, start: "top 85%" },
	});
	ScrollTrigger.create({ trigger: win, start: PLAY_START, once: true, onEnter: onPlay });
	fadeUpChildren(root);
}
