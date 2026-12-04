"use client";

import { cn } from "@fsd/shared/lib/classnames";
import { getSubmodelColor } from "@fsd/shared/lib/xyflow";
import { useTranslation } from "@fsd/shared/i18n/use-translation";
import { HEADER_HEIGHT, layoutThumbnail } from "../lib/thumbnail";
import type { SolutionPreview } from "../model/solution";

/** Corner radius of a table, in canvas units (0.75rem in the editor). */
const TABLE_RADIUS = 12;

interface SolutionThumbnailProps {
	preview: SolutionPreview;
	name: string;
	className?: string;
}

/**
 * SVG miniature of a project's last saved diagram: tables colored by
 * submodel like the canvas, their rows and the relationship lines.
 */
export function SolutionThumbnail({ preview, name, className }: SolutionThumbnailProps) {
	const { t } = useTranslation();
	const layout = layoutThumbnail(preview);

	if (!layout) {
		return (
			<div
				className={cn(
					className,
					"flex items-center justify-center",
					"bg-primary-gray",
					"text-sm text-semilighter-gray",
				)}
			>
				{t("other.emptyProject")}
			</div>
		);
	}

	const { viewBox, tables, edges, hiddenTables } = layout;

	return (
		<div className="relative w-full h-full">
			<svg
				role="img"
				aria-label={name}
				viewBox={`${viewBox.x} ${viewBox.y} ${viewBox.width} ${viewBox.height}`}
				preserveAspectRatio="xMidYMid meet"
				className={cn(className, "block bg-primary-gray")}
			>
				<g className="stroke-lighter-gray">
					{edges.map((edge) => (
						<line
							key={`${edge.x1},${edge.y1},${edge.x2},${edge.y2}`}
							x1={edge.x1}
							y1={edge.y1}
							x2={edge.x2}
							y2={edge.y2}
							strokeWidth={1.5}
							vectorEffect="non-scaling-stroke"
						/>
					))}
				</g>
				{tables.map((table) => {
					const color = getSubmodelColor(table.submodel);
					return (
						<g key={table.id} data-testid="thumbnail-table">
							<rect
								x={table.x}
								y={table.y}
								width={table.width}
								height={table.height}
								rx={TABLE_RADIUS}
								className="fill-terciary-gray stroke-gray"
								strokeWidth={1}
								vectorEffect="non-scaling-stroke"
							/>
							<rect
								x={table.x}
								y={table.y}
								width={table.width}
								height={HEADER_HEIGHT}
								rx={TABLE_RADIUS}
								fill={color}
							/>
							<rect
								x={table.x}
								y={table.y + HEADER_HEIGHT / 2}
								width={table.width}
								height={HEADER_HEIGHT / 2}
								fill={color}
							/>
							{table.rowLines.map((y) => (
								<line
									key={y}
									x1={table.x}
									y1={y}
									x2={table.x + table.width}
									y2={y}
									className="stroke-gray"
									strokeWidth={1}
									vectorEffect="non-scaling-stroke"
								/>
							))}
						</g>
					);
				})}
			</svg>
			{hiddenTables > 0 && (
				<span
					className={cn(
						"absolute top-2 right-2",
						"px-2 py-0.5",
						"rounded-full",
						"bg-secondary-gray",
						"text-xs text-semilighter-gray",
					)}
				>
					+{hiddenTables} {t("other.moreTables")}
				</span>
			)}
		</div>
	);
}
