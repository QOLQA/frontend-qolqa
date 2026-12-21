export interface FitSize {
	width: number;
	height: number;
}

export interface FitResult {
	scale: number;
	x: number;
	y: number;
}

/**
 * contain: the content fits inside the container, centered.
 * width: the content fills the container width; the caller sizes the
 * container height from the result.
 */
export type FitMode = "contain" | "width";

export function computeFit(
	container: FitSize,
	content: FitSize,
	mode: FitMode,
	padding = 0,
): FitResult {
	if (content.width <= 0 || content.height <= 0) {
		return { scale: 1, x: 0, y: 0 };
	}

	const availableWidth = Math.max(container.width - padding * 2, 0);

	if (mode === "width") {
		return { scale: availableWidth / content.width, x: padding, y: padding };
	}

	const availableHeight = Math.max(container.height - padding * 2, 0);
	const scale = Math.min(
		availableWidth / content.width,
		availableHeight / content.height,
	);

	return {
		scale,
		x: (container.width - content.width * scale) / 2,
		y: (container.height - content.height * scale) / 2,
	};
}
