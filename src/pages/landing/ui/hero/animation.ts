import gsap from "gsap";
import { SplitText } from "gsap/SplitText";
import {
	ECOMMERCE_V1_METRICS,
	ECOMMERCE_V2_METRICS,
	EMPTY_METRICS,
	type DemoMetricValues,
} from "../../config/demo-metrics";
import {
	attachMagnetic,
	buildCanvasTimeline,
	tweenValues,
} from "../../lib/motion";

gsap.registerPlugin(SplitText);

const TITLE_STAGGER = 0.06;
const TITLE_DURATION = 1.1;
const STRIKE_AT = 0.9;
const REVEAL_AT = 0.5;
const WINDOW_AT = 0.4;
const WINDOW_RISE = 80;
const WINDOW_TILT_IN = 12;
const WINDOW_PERSPECTIVE = 1400;
const WINDOW_TILT_MAX = 5;
const SPOT_DURATION = 0.8;
const SPOT_START = { xRatio: 0.62, y: 320 };
const LOOP_DELAY = 1.4;
const METRICS_DURATION = 1.4;
const CURSOR_START = { xRatio: 0.75, yRatio: 0.6 };
const CURSOR_TRAVEL = 1.1;
const CURSOR_TARGET_X = 0.7;
/** How long v1.0 stays on screen before the loop starts again */
const V1_HOLD = 3.6;

interface HeroAnimationOptions {
	onMetricsA: (values: DemoMetricValues) => void;
	onMetricsB: (values: DemoMetricValues) => void;
}

const pick = <T extends Element>(root: Element, name: string) =>
	root.querySelector<T>(`[data-hero="${name}"]`);

function pointOf(body: Element, target: Element) {
	const bodyRect = body.getBoundingClientRect();
	const rect = target.getBoundingClientRect();
	return {
		x: rect.left - bodyRect.left + rect.width * CURSOR_TARGET_X,
		y: rect.top - bodyRect.top + rect.height / 2,
	};
}

function intro(root: HTMLElement) {
	const title = pick<HTMLElement>(root, "title");
	const split = title
		? SplitText.create(title, { type: "lines,words", mask: "lines" })
		: null;

	gsap.set(pick(root, "window"), { transformPerspective: WINDOW_PERSPECTIVE });
	return gsap
		.timeline({ defaults: { ease: "expo.out" } })
		.from(split?.words ?? [], {
			yPercent: 110,
			duration: TITLE_DURATION,
			stagger: TITLE_STAGGER,
		}, 0.1)
		.to(pick(root, "strike"), { scaleX: 1, duration: 0.6, ease: "power2.inOut" }, STRIKE_AT)
		.from(root.querySelectorAll("[data-hero-reveal]"), {
			y: 24,
			opacity: 0,
			duration: 0.9,
			stagger: 0.08,
		}, REVEAL_AT)
		.from(pick(root, "window"), {
			y: WINDOW_RISE,
			rotateX: WINDOW_TILT_IN,
			opacity: 0,
			duration: 1.4,
		}, WINDOW_AT);
}

/** v2.0 builds itself, the cursor opens the version menu and v1.0 wins */
function versionLoop(root: HTMLElement, options: HeroAnimationOptions) {
	const body = pick<HTMLElement>(root, "body");
	const frameA = pick<HTMLElement>(root, "frame-a");
	const layerB = pick<HTMLElement>(root, "layer-b");
	const cursor = pick<SVGElement>(root, "cursor");
	const ring = pick<HTMLElement>(root, "ring");
	if (!body || !frameA || !layerB || !cursor || !ring) return;

	const play = () => {
		const dropdown = frameA.querySelector('[data-demo="version-dropdown"]');
		if (!dropdown) return;
		const drop = pointOf(body, dropdown);
		const start = {
			x: body.clientWidth * CURSOR_START.xRatio,
			y: body.clientHeight * CURSOR_START.yRatio,
		};

		gsap
			.timeline({ onComplete: play })
			.set(layerB, { opacity: 0 })
			.call(() => options.onMetricsA(EMPTY_METRICS))
			.add(buildCanvasTimeline(frameA))
			.add(tweenValues(EMPTY_METRICS, ECOMMERCE_V2_METRICS, options.onMetricsA, METRICS_DURATION), "-=0.5")
			.set(cursor, { x: start.x, y: start.y, opacity: 0 }, "+=0.8")
			.to(cursor, { opacity: 1, duration: 0.2 })
			.to(cursor, { x: drop.x, y: drop.y, duration: CURSOR_TRAVEL, ease: "power2.inOut" })
			.set(ring, { x: drop.x, y: drop.y })
			.fromTo(ring, { scale: 0.4, opacity: 1 }, { scale: 1.4, opacity: 0, duration: 0.5, immediateRender: false })
			.to(cursor, { scale: 0.85, duration: 0.1, yoyo: true, repeat: 1 }, "<")
			.call(() => options.onMetricsB(ECOMMERCE_V2_METRICS))
			.to(layerB, { opacity: 1, duration: 0.5 })
			.add(buildCanvasTimeline(layerB), "<")
			.add(tweenValues(ECOMMERCE_V2_METRICS, ECOMMERCE_V1_METRICS, options.onMetricsB, METRICS_DURATION), "-=0.6")
			.to(cursor, { opacity: 0, duration: 0.3 }, "<")
			.to({}, { duration: V1_HOLD })
			.to(layerB, { opacity: 0, duration: 0.6 });
	};

	gsap.delayedCall(LOOP_DELAY, play);
}

/** `introPlaying` keeps the tilt off while the window is still rising in */
function pointerEffects(root: HTMLElement, introPlaying: () => boolean) {
	const spot = pick<HTMLElement>(root, "spot");
	const win = pick<HTMLElement>(root, "window");
	const cleanups: (() => void)[] = [
		attachMagnetic(Array.from(root.querySelectorAll<HTMLElement>("[data-magnetic]"))),
	];

	if (spot) {
		gsap.set(spot, {
			xPercent: -50,
			yPercent: -50,
			x: root.clientWidth * SPOT_START.xRatio,
			y: SPOT_START.y,
		});
		const moveX = gsap.quickTo(spot, "x", { duration: SPOT_DURATION, ease: "power3" });
		const moveY = gsap.quickTo(spot, "y", { duration: SPOT_DURATION, ease: "power3" });
		const onMove = (event: PointerEvent) => {
			const rect = root.getBoundingClientRect();
			moveX(event.clientX - rect.left);
			moveY(event.clientY - rect.top);
		};
		root.addEventListener("pointermove", onMove);
		cleanups.push(() => root.removeEventListener("pointermove", onMove));
	}

	if (win) {
		const tiltX = gsap.quickTo(win, "rotationX", { duration: 0.6 });
		const tiltY = gsap.quickTo(win, "rotationY", { duration: 0.6 });
		const onMove = (event: PointerEvent) => {
			if (introPlaying()) return;
			const rect = win.getBoundingClientRect();
			tiltY(((event.clientX - rect.left) / rect.width - 0.5) * WINDOW_TILT_MAX);
			tiltX(-((event.clientY - rect.top) / rect.height - 0.5) * WINDOW_TILT_MAX);
		};
		const onLeave = () => {
			tiltX(0);
			tiltY(0);
		};
		win.addEventListener("pointermove", onMove);
		win.addEventListener("pointerleave", onLeave);
		cleanups.push(() => {
			win.removeEventListener("pointermove", onMove);
			win.removeEventListener("pointerleave", onLeave);
		});
	}

	return () => cleanups.forEach((cleanup) => cleanup());
}

export function createHeroAnimation(root: HTMLElement, options: HeroAnimationOptions) {
	const introTimeline = intro(root);
	versionLoop(root, options);
	return pointerEffects(root, () => introTimeline.isActive());
}
