"use client";

import { useId, useLayoutEffect, useRef, useState } from "react";
import { useTheme } from "next-themes";
import { TableNodeContent } from "@fsd/entities/table";
import { getCanvasThemeColors } from "@fsd/shared/lib/xyflow/canvas-theme-colors";
import { cn } from "@fsd/shared/lib/classnames";
import type { DemoSchema } from "../../config/demo-data";
import {
	foreignKeyFor,
	routeEdge,
	type EdgeRoute,
	type NodeBox,
} from "../../lib/canvas-edges";
import { DemoCardinalityLabel } from "./demo-cardinality-label";

interface DemoCanvasProps {
	schema: DemoSchema;
	/** Template cards lift each node with a shadow */
	elevated?: boolean;
}

interface RoutedEdge extends EdgeRoute {
	id: string;
	cardinality: string;
}

interface CanvasLayout {
	width: number;
	height: number;
	edges: RoutedEdge[];
}

const EDGE_STROKE_WIDTH = 2;
const EDGE_DASH = "8 4";
const MARKER_SIZE = 20;
const LABEL_WIDTH = 170;
const LABEL_HEIGHT = 40;

const rootFontSize = () =>
	Number.parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;

/** Offset of `element` inside `ancestor`, ignoring transforms */
function offsetWithin(element: HTMLElement, ancestor: HTMLElement): number {
	let top = 0;
	let current: HTMLElement | null = element;
	while (current && current !== ancestor) {
		top += current.offsetTop;
		current = current.offsetParent as HTMLElement | null;
	}
	return top;
}

/** Vertical center of the attribute row called `field` in a node */
function rowCenter(node: HTMLElement, field: string): number {
	const rows = node.querySelectorAll<HTMLElement>(".table-attribute");
	const row = Array.from(rows).find(
		(candidate) => candidate.querySelector("span")?.textContent?.trim() === field,
	);
	if (!row) return node.offsetHeight / 2;
	return offsetWithin(row, node) + row.offsetHeight / 2;
}

function measure(root: HTMLElement, schema: DemoSchema): CanvasLayout {
	const boxes = new Map<string, { element: HTMLElement; box: NodeBox }>();
	let width = 0;
	let height = 0;

	root.querySelectorAll<HTMLElement>("[data-demo-node]").forEach((element) => {
		const box = {
			left: element.offsetLeft,
			top: element.offsetTop,
			width: element.offsetWidth,
			height: element.offsetHeight,
		};
		boxes.set(element.dataset.demoNode ?? "", { element, box });
		width = Math.max(width, box.left + box.width);
		height = Math.max(height, box.top + box.height);
	});

	const labels = new Map(schema.nodes.map((node) => [node.table.id, node.table.label]));
	const edges = schema.edges.flatMap((edge) => {
		const source = boxes.get(edge.source);
		const target = boxes.get(edge.target);
		if (!source || !target) return [];
		const field = foreignKeyFor(labels.get(edge.source) ?? "");
		const route = routeEdge(
			source.box,
			target.box,
			rowCenter(source.element, "id"),
			rowCenter(target.element, field),
		);
		return [{ id: edge.id, cardinality: edge.cardinality, ...route }];
	});

	return { width, height, edges };
}

const sameLayout = (a: CanvasLayout, b: CanvasLayout) =>
	JSON.stringify(a) === JSON.stringify(b);

/**
 * Real collection nodes of the app (`TableNodeContent`) placed like in the
 * template, joined by the canvas' dashed relationships.
 */
export function DemoCanvas({ schema, elevated = false }: DemoCanvasProps) {
	const rootRef = useRef<HTMLDivElement>(null);
	const markerId = useId();
	const { resolvedTheme } = useTheme();
	const colors = getCanvasThemeColors(resolvedTheme);
	const [layout, setLayout] = useState<CanvasLayout>({
		width: 0,
		height: 0,
		edges: [],
	});

	useLayoutEffect(() => {
		const root = rootRef.current;
		if (!root) return;

		const update = () => {
			const next = measure(root, schema);
			const rem = rootFontSize();
			root.style.width = `${next.width / rem}rem`;
			root.style.height = `${next.height / rem}rem`;
			setLayout((previous) => (sameLayout(previous, next) ? previous : next));
		};

		const observer = new ResizeObserver(update);
		root
			.querySelectorAll("[data-demo-node]")
			.forEach((node) => observer.observe(node));
		update();

		return () => observer.disconnect();
	}, [schema]);

	return (
		<div ref={rootRef} className="relative">
			<svg
				className="absolute inset-0 size-full overflow-visible"
				viewBox={`0 0 ${layout.width || 1} ${layout.height || 1}`}
				aria-hidden="true"
			>
				<defs>
					<marker
						id={markerId}
						viewBox="-10 -10 20 20"
						refX="0"
						refY="0"
						markerWidth={MARKER_SIZE}
						markerHeight={MARKER_SIZE}
						markerUnits="userSpaceOnUse"
						orient="auto-start-reverse"
					>
						<polyline
							points="-5,-4 0,0 -5,4 -5,-4"
							fill={colors.edgeStroke}
							stroke={colors.edgeStroke}
							strokeLinecap="round"
							strokeLinejoin="round"
						/>
					</marker>
				</defs>
				{layout.edges.map((edge) => (
					<path
						key={edge.id}
						data-demo-edge
						d={edge.path}
						fill="none"
						stroke={colors.edgeStroke}
						strokeWidth={EDGE_STROKE_WIDTH}
						strokeDasharray={EDGE_DASH}
						markerEnd={`url(#${markerId})`}
					/>
				))}
				{layout.edges.map((edge) => (
					<foreignObject
						key={`${edge.id}-label`}
						width={LABEL_WIDTH}
						height={LABEL_HEIGHT}
						x={edge.labelX - LABEL_WIDTH / 2}
						y={edge.labelY - LABEL_HEIGHT / 2}
						className="overflow-visible"
					>
						<DemoCardinalityLabel cardinality={edge.cardinality} />
					</foreignObject>
				))}
			</svg>

			{schema.nodes.map(({ table, positionClassName }) => (
				<div
					key={table.id}
					data-demo-node={table.id}
					className={cn(
						"absolute",
						positionClassName,
						elevated && "rounded-lg shadow-[0_1.5rem_3rem_rgba(0,0,0,0.45)]",
					)}
				>
					<TableNodeContent data={table} id={table.id} />
				</div>
			))}
		</div>
	);
}
