import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { fadeUpChildren } from "../../lib/fade-up";
import { buildCanvasTimeline, countText } from "../../lib/motion";

gsap.registerPlugin(ScrollTrigger, SplitText);

const MANIFESTO_DIM = 0.14;
const DESIGN_RISE = 60;
const DESIGN_STAGGER = 0.15;
const CANVAS_DELAY = 0.3;
const CANVAS_STAGGER = 0.2;
const SCORE_STAGGER = 0.3;
const BEST_AT = 1.6;
const OTHER_DIM = 0.6;

export function createProblemAnimation(root: HTMLElement) {

	const manifesto = root.querySelector<HTMLElement>("[data-problem=manifesto]");
	if (manifesto) {
		const split = SplitText.create(manifesto, { type: "words" });
		gsap.fromTo(split.words, { opacity: MANIFESTO_DIM }, {
			opacity: 1,
			stagger: 0.1,
			ease: "none",
			scrollTrigger: { trigger: manifesto, start: "top 80%", end: "bottom 40%", scrub: true },
		});
	}
	fadeUpChildren(root);

	const grid = root.querySelector("[data-problem=designs]");
	const designs = gsap.utils.toArray<HTMLElement>("[data-design]", root);
	if (!grid || !designs.length) return;

	gsap.from(designs, {
		y: DESIGN_RISE,
		opacity: 0,
		duration: 0.9,
		stagger: DESIGN_STAGGER,
		ease: "expo.out",
		scrollTrigger: { trigger: grid, start: "top 80%" },
	});

	ScrollTrigger.create({
		trigger: grid,
		start: "top 70%",
		once: true,
		onEnter: () => {
			designs.forEach((design, index) =>
				buildCanvasTimeline(design, { delay: CANVAS_DELAY + index * CANVAS_STAGGER }),
			);
		},
	});

	ScrollTrigger.create({
		trigger: grid,
		start: "top 40%",
		once: true,
		onEnter: () => {
			const timeline = gsap.timeline();
			designs.forEach((design, index) => {
				const total = design.querySelector("[data-score=total]");
				const completude = design.querySelector("[data-score=completude]");
				timeline.call(() => {
					design.dataset.revealed = "true";
					countText(total, 0, Number(design.dataset.total));
					countText(completude, 0, Number(design.dataset.completude), { suffix: "%" });
				}, undefined, index * SCORE_STAGGER);
			});

			const best = designs.find((design) => design.dataset.best === "true");
			if (!best) return;
			timeline
				.call(() => {
					best.dataset.winner = "true";
				}, undefined, BEST_AT)
				.to(best.querySelector("[data-best-pill]"), { opacity: 1, y: 0, duration: 0.5, ease: "back.out(2.4)" }, BEST_AT)
				.to(designs.filter((design) => design !== best), { opacity: OTHER_DIM, duration: 0.6 }, BEST_AT);
		},
	});
}
