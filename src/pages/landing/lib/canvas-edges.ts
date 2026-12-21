export interface NodeBox {
	left: number;
	top: number;
	width: number;
	height: number;
}

export interface EdgeRoute {
	path: string;
	labelX: number;
	labelY: number;
}

/** Name of the reference column a collection gets in another one: orders → order_id */
export function foreignKeyFor(collection: string): string {
	return `${collection.replace(/s$/, "")}_id`;
}

/**
 * Orthogonal route, like the app's smooth-step edges with no radius.
 * A target under its source joins bottom to top; otherwise the edge leaves the
 * source's right side at `sourceRow` and enters the target's left side at
 * `targetRow` (both relative to their node).
 */
export function routeEdge(
	source: NodeBox,
	target: NodeBox,
	sourceRow: number,
	targetRow: number,
): EdgeRoute {
	const isBelow =
		target.top >= source.top + source.height &&
		Math.abs(target.left - source.left) < source.width / 2;

	if (isBelow) {
		const x = source.left + source.width / 2;
		const y1 = source.top + source.height;
		const y2 = target.top;
		return { path: `M${x} ${y1} V${y2}`, labelX: x, labelY: (y1 + y2) / 2 };
	}

	const x1 = source.left + source.width;
	const y1 = source.top + sourceRow;
	const x2 = target.left;
	const y2 = target.top + targetRow;
	const midX = (x1 + x2) / 2;

	return {
		path: `M${x1} ${y1} H${midX} V${y2} H${x2}`,
		labelX: midX,
		labelY: (y1 + y2) / 2,
	};
}
