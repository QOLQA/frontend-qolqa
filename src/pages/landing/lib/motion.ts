"use client";

import gsap from "gsap";

const NODE_RISE = 30;
const NODE_DURATION = 0.6;
const NODE_STAGGER = 0.09;
const EDGE_DURATION = 0.8;
const EDGE_STAGGER = 0.1;
const EDGE_DASH_LENGTH = 2000;
const LABEL_DURATION = 0.35;
const LABEL_STAGGER = 0.06;
const COUNT_DURATION = 1.1;
const MAGNETIC_DURATION = 0.4;
const MAGNETIC_PULL_X = 0.25;
const MAGNETIC_PULL_Y = 0.35;

/** Nodes rise, relationships draw and their labels pop: the canvas "builds" itself */
export function buildCanvasTimeline(
	host: Element,
	vars: gsap.TimelineVars = {},
): gsap.core.Timeline {
	const nodes = host.querySelectorAll("[data-demo-node]");
	const edges = host.querySelectorAll("[data-demo-edge]");
	const labels = host.querySelectorAll("[data-demo-edge-label]");
	const timeline = gsap.timeline(vars);

	if (nodes.length) {
		timeline.fromTo(
			nodes,
			{ opacity: 0, y: NODE_RISE },
			{
				opacity: 1,
				y: 0,
				duration: NODE_DURATION,
				stagger: NODE_STAGGER,
				ease: "back.out(1.5)",
			},
		);
	}
	if (edges.length) {
		timeline.fromTo(
			edges,
			{ strokeDasharray: `0 ${EDGE_DASH_LENGTH}` },
			{
				strokeDasharray: `${EDGE_DASH_LENGTH} 0`,
				duration: EDGE_DURATION,
				stagger: EDGE_STAGGER,
				ease: "power2.inOut",
				onComplete: () => {
					gsap.set(edges, { clearProps: "strokeDasharray" });
				},
			},
			"-=0.2",
		);
	}
	if (labels.length) {
		timeline.fromTo(
			labels,
			{ opacity: 0, scale: 0.6 },
			{
				opacity: 1,
				scale: 1,
				duration: LABEL_DURATION,
				stagger: LABEL_STAGGER,
				ease: "back.out(2)",
			},
			"-=0.4",
		);
	}

	return timeline;
}

const decimalsOf = (value: number) => {
	const [, decimals = ""] = String(value).split(".");
	return decimals.length;
};

/** Counts the text of `target` from `from` to `to`, keeping the decimals of `to` */
export function countText(
	target: Element | null,
	from: number,
	to: number,
	{ duration = COUNT_DURATION, suffix = "", decimals = decimalsOf(to) } = {},
) {
	if (!target) return gsap.to({}, { duration: 0 });
	const counter = { value: from };

	return gsap.to(counter, {
		value: to,
		duration,
		ease: "power2.out",
		onUpdate: () => {
			target.textContent = `${counter.value.toFixed(decimals)}${suffix}`;
		},
	});
}

/** Tweens every numeric key of `from` to `to` and reports each frame */
export function tweenValues<T extends object>(
	from: T,
	to: T,
	onUpdate: (values: T) => void,
	duration = COUNT_DURATION,
) {
	const current = { ...from };

	return gsap.to(current, {
		...to,
		duration,
		ease: "power2.out",
		onUpdate: () => onUpdate({ ...current }),
	});
}

/** Buttons that follow the pointer a little; returns the cleanup */
export function attachMagnetic(elements: HTMLElement[]): () => void {
	const cleanups = elements.map((element) => {
		const moveX = gsap.quickTo(element, "x", {
			duration: MAGNETIC_DURATION,
			ease: "power3",
		});
		const moveY = gsap.quickTo(element, "y", {
			duration: MAGNETIC_DURATION,
			ease: "power3",
		});
		const onMove = (event: PointerEvent) => {
			const rect = element.getBoundingClientRect();
			moveX((event.clientX - rect.left - rect.width / 2) * MAGNETIC_PULL_X);
			moveY((event.clientY - rect.top - rect.height / 2) * MAGNETIC_PULL_Y);
		};
		const onLeave = () => {
			moveX(0);
			moveY(0);
		};

		element.addEventListener("pointermove", onMove);
		element.addEventListener("pointerleave", onLeave);
		return () => {
			element.removeEventListener("pointermove", onMove);
			element.removeEventListener("pointerleave", onLeave);
		};
	});

	return () => cleanups.forEach((cleanup) => cleanup());
}
