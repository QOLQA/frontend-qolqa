import gsap from "gsap";
import { SplitText } from "gsap/SplitText";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { attachMagnetic } from "../../lib/motion";

gsap.registerPlugin(ScrollTrigger, SplitText);

const CHAR_STAGGER = 0.02;
const CHAR_TILT = 8;
const FLOAT_Y = 18;
const FLOAT_X = 10;
const FLOAT_ROTATION = 2;
const FLOAT_DURATION = 3;
const FLOAT_DURATION_STEP = 0.4;
const GLOW_SCALE = 1.15;
const GLOW_DURATION = 4;

export function createFinalAnimation(root: HTMLElement) {

	const title = root.querySelector<HTMLElement>("[data-final=title]");
	if (title) {
		const split = SplitText.create(title, { type: "words,chars" });
		gsap.from(split.chars, {
			yPercent: 100,
			opacity: 0,
			rotate: CHAR_TILT,
			stagger: CHAR_STAGGER,
			duration: 0.9,
			ease: "expo.out",
			scrollTrigger: { trigger: root, start: "top 65%" },
		});
	}

	gsap.utils.toArray<HTMLElement>("[data-final=node]", root).forEach((node, index) => {
		const side = index % 2 ? -1 : 1;
		gsap.to(node, {
			y: FLOAT_Y * side,
			x: -FLOAT_X * side,
			rotation: -FLOAT_ROTATION * side,
			duration: FLOAT_DURATION + index * FLOAT_DURATION_STEP,
			repeat: -1,
			yoyo: true,
			ease: "sine.inOut",
		});
		gsap.from(node, {
			opacity: 0,
			scale: 0.6,
			duration: 0.8,
			delay: index * 0.1,
			scrollTrigger: { trigger: root, start: "top 70%" },
		});
	});

	gsap.to(root.querySelector("[data-final=glow]"), {
		scale: GLOW_SCALE,
		opacity: 0.7,
		duration: GLOW_DURATION,
		repeat: -1,
		yoyo: true,
		ease: "sine.inOut",
	});

	return attachMagnetic(Array.from(root.querySelectorAll<HTMLElement>("[data-magnetic]")));
}
