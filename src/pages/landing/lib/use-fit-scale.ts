"use client";

import { useLayoutEffect, type RefObject } from "react";
import { computeFit, type FitMode } from "./fit-scale";

interface FitScaleOptions {
	mode: FitMode;
	paddingRem: number;
}

const rootFontSize = () =>
	Number.parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;

/**
 * Scales `content` (rendered at its own, fixed size) into `container`, so the
 * app screens keep the layout they have in the app at any landing width.
 */
export function useFitScale(
	containerRef: RefObject<HTMLElement | null>,
	contentRef: RefObject<HTMLElement | null>,
	{ mode, paddingRem }: FitScaleOptions,
) {
	useLayoutEffect(() => {
		const container = containerRef.current;
		const content = contentRef.current;
		if (!container || !content) return;

		const update = () => {
			const rem = rootFontSize();
			const padding = paddingRem * rem;
			const fit = computeFit(
				{ width: container.clientWidth, height: container.clientHeight },
				{ width: content.offsetWidth, height: content.offsetHeight },
				mode,
				padding,
			);

			content.style.transform = `translate(${fit.x / rem}rem, ${fit.y / rem}rem) scale(${fit.scale})`;
			if (mode === "width") {
				container.style.height = `${(content.offsetHeight * fit.scale + padding * 2) / rem}rem`;
			}
		};

		const observer = new ResizeObserver(update);
		observer.observe(container);
		observer.observe(content);
		update();

		return () => observer.disconnect();
	}, [containerRef, contentRef, mode, paddingRem]);
}
