import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const FADE_RISE = 40;
const FADE_DURATION = 1;
const FADE_START = "top 88%";

/** Every `[data-fade-up]` inside `root` rises in when it enters the viewport */
export function fadeUpChildren(root: Element) {
	root.querySelectorAll("[data-fade-up]").forEach((element) => {
		gsap.from(element, {
			y: FADE_RISE,
			opacity: 0,
			duration: FADE_DURATION,
			ease: "expo.out",
			scrollTrigger: { trigger: element, start: FADE_START },
		});
	});
}
