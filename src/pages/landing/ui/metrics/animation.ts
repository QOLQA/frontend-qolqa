import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ECOMMERCE_V2_METRICS, getMetricsTotal } from "../../config/demo-metrics";
import { countText } from "../../lib/motion";

gsap.registerPlugin(ScrollTrigger);

const CARD_RISE = 60;
const CARD_STAGGER = 0.1;
const TOTAL_DURATION = 2;
const COMPLETUDE_STEPS = [33, 67];
const COMPLETUDE_STEP = 1.1;
const COMPLETUDE_HOLD = 2.2;
const COMPLETUDE_DIM = 0.35;
const SHAKE_DISTANCE = 6;
const AP_DRAW = 1.1;
const AP_HOLD = 1.4;
const AP_DIM = 0.15;
const AP_DOT_RADIUS = 4;
const RC_REPEAT_DELAY = 2.4;
const TILT_MAX = 5;

const setArc = (arc: Element, percentage: number, duration: number) =>
	gsap.to(arc, { attr: { "stroke-dasharray": `${percentage} 100` }, duration, ease: "power3.out" });

/** Queries get checked one by one; the third one is missing */
function completudeLoop(root: HTMLElement, outOf: string) {
	const rows = gsap.utils.toArray<HTMLElement>("[data-query-row]", root);
	const arc = root.querySelector("[data-bento=arc]");
	const percentage = root.querySelector("[data-bento=percentage]");
	const count = root.querySelector("[data-bento=count]");
	if (rows.length < 3 || !arc || !percentage || !count) return;
	const progress = (done: number) => `${done} ${outOf} ${rows.length}`;

	const timeline = gsap.timeline({ repeat: -1, repeatDelay: 0.6 });
	timeline
		.call(() => {
			rows.forEach((row) => delete row.dataset.state);
			percentage.textContent = "0";
			count.textContent = progress(0);
		})
		.set(arc, { attr: { "stroke-dasharray": "0 100" } })
		.fromTo(rows, { x: -16, opacity: COMPLETUDE_DIM }, { x: 0, opacity: COMPLETUDE_DIM, duration: 0.4, stagger: 0.08 });

	COMPLETUDE_STEPS.forEach((value, index) => {
		const row = rows[index];
		timeline
			.to(row, { opacity: 1, duration: 0.25 }, `+=${index ? COMPLETUDE_STEP - 0.6 : 0.4}`)
			.call(() => {
				row.dataset.state = "ok";
				count.textContent = progress(index + 1);
			})
			.fromTo(row.querySelector("i"), { scale: 0.3 }, { scale: 1, duration: 0.45, ease: "back.out(3)" })
			.add(setArc(arc, value, 0.8), "<")
			.add(countText(percentage, Number(percentage.textContent) || 0, value, { duration: 0.8, decimals: 0 }), "<");
	});

	const missing = rows[2];
	timeline
		.to(missing, { opacity: 1, duration: 0.25 }, `+=${COMPLETUDE_STEP - 0.6}`)
		.call(() => {
			missing.dataset.state = "miss";
		})
		.to(missing, { x: SHAKE_DISTANCE, duration: 0.06, repeat: 5, yoyo: true, ease: "sine.inOut" })
		.to({}, { duration: COMPLETUDE_HOLD });
}

/** The path to the data draws itself through the nesting levels */
function accessPatternLoop(root: HTMLElement) {
	const path = root.querySelector<SVGPathElement>("[data-bento=ap-path]");
	const dot = root.querySelector("[data-bento=ap-dot]");
	const levels = root.querySelectorAll("[data-bento=ap-level]");
	if (!path || !dot) return;
	const length = path.getTotalLength();

	gsap.set(path, { attr: { "stroke-dasharray": length, "stroke-dashoffset": length } });
	gsap
		.timeline({ repeat: -1, repeatDelay: 0.5 })
		.fromTo(levels, { opacity: AP_DIM }, { opacity: 1, duration: 0.35, stagger: 0.3 })
		.set(dot, { attr: { r: 0 } })
		.to(path, { attr: { "stroke-dashoffset": 0 }, duration: AP_DRAW, ease: "power2.inOut" })
		.to(dot, { attr: { r: AP_DOT_RADIUS }, duration: 0.35, ease: "back.out(3)" }, `-=${AP_DRAW / 2}`)
		.to({}, { duration: AP_HOLD })
		.to(path, { attr: { "stroke-dashoffset": -length }, duration: 0.7, ease: "power2.in" })
		.to(dot, { attr: { r: 0 }, duration: 0.3 }, "<")
		.to(levels, { opacity: AP_DIM, duration: 0.3 }, "<")
		.set(path, { attr: { "stroke-dashoffset": length } });
}

function tiltCards(cards: HTMLElement[]) {
	const cleanups = cards.map((card) => {
		const onMove = (event: PointerEvent) => {
			const rect = card.getBoundingClientRect();
			card.style.setProperty("--mx", `${(event.clientX - rect.left) / 16}rem`);
			card.style.setProperty("--my", `${(event.clientY - rect.top) / 16}rem`);
			gsap.to(card, {
				rotationY: ((event.clientX - rect.left) / rect.width - 0.5) * TILT_MAX,
				rotationX: -((event.clientY - rect.top) / rect.height - 0.5) * TILT_MAX,
				transformPerspective: 1000,
				duration: 0.5,
			});
		};
		const onLeave = () => gsap.to(card, { rotationX: 0, rotationY: 0, duration: 0.6 });
		card.addEventListener("pointermove", onMove);
		card.addEventListener("pointerleave", onLeave);
		return () => {
			card.removeEventListener("pointermove", onMove);
			card.removeEventListener("pointerleave", onLeave);
		};
	});
	return () => cleanups.forEach((cleanup) => cleanup());
}

export function createMetricsAnimation(root: HTMLElement, { outOf }: { outOf: string }) {
	const bento = root.querySelector("[data-bento=grid]");
	const cards = gsap.utils.toArray<HTMLElement>("[data-bento-card]", root);
	if (!bento) return;

	gsap.from(cards, {
		y: CARD_RISE,
		opacity: 0,
		duration: 1,
		stagger: CARD_STAGGER,
		ease: "expo.out",
		scrollTrigger: { trigger: bento, start: "top 80%" },
	});
	gsap.from(root.querySelectorAll("[data-bento-bar]"), {
		scaleX: 0,
		duration: 1.2,
		stagger: CARD_STAGGER,
		ease: "power3.inOut",
		scrollTrigger: { trigger: bento, start: "top 70%" },
	});
	ScrollTrigger.create({
		trigger: bento,
		start: "top 65%",
		once: true,
		onEnter: () => {
			countText(root.querySelector("[data-bento=total]"), 0, getMetricsTotal(ECOMMERCE_V2_METRICS), {
				duration: TOTAL_DURATION,
				decimals: 2,
			});
			completudeLoop(root, outOf);
			accessPatternLoop(root);
		},
	});

	gsap.from(root.querySelectorAll("[data-bento=rc-line]"), {
		scaleX: 0,
		transformOrigin: "left",
		stagger: 0.12,
		duration: 0.8,
		ease: "power3.out",
		repeat: -1,
		repeatDelay: RC_REPEAT_DELAY,
		yoyo: true,
	});
	gsap.to(root.querySelectorAll("[data-bento=rd-hit]"), {
		opacity: 0.35,
		duration: 0.8,
		repeat: -1,
		yoyo: true,
		ease: "sine.inOut",
	});

	return tiltCards(cards);
}
