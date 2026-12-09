import type { SolutionPreview } from "../../model/solution";

/** Canvas units of a table, matching the editor (18rem wide, 2.5rem rows). */
export const TABLE_WIDTH = 288;
export const HEADER_HEIGHT = 40;
export const ROW_HEIGHT = 40;

/** Space around the diagram so tables do not touch the card edges. */
const VIEWBOX_PADDING = 48;
/** Thumbnail size the card renders at (CSS px), used to decide row detail. */
const TARGET_WIDTH = 300;
const TARGET_HEIGHT = 198;
/** Rows thinner than this on screen are noise, so they are not drawn. */
const MIN_VISIBLE_ROW_PX = 3;
/** At most this many row separators per table. */
const MAX_ROW_LINES = 12;

export type ThumbnailTable = {
	id: string;
	submodel: number;
	x: number;
	y: number;
	width: number;
	height: number;
	/** Y positions (canvas units) of the separators between rows. */
	rowLines: number[];
};

export type ThumbnailEdge = {
	x1: number;
	y1: number;
	x2: number;
	y2: number;
};

export type ThumbnailLayout = {
	viewBox: { x: number; y: number; width: number; height: number };
	tables: ThumbnailTable[];
	edges: ThumbnailEdge[];
	/** Tables of the project the backend left out of the preview. */
	hiddenTables: number;
};

const tableHeight = (rows: number): number => HEADER_HEIGHT + Math.max(rows, 1) * ROW_HEIGHT;

/**
 * Turns a backend preview into drawable geometry: one box per table sized by
 * its rows, edges between table centers and a viewBox that fits them all.
 * Returns `null` when the preview has no tables.
 */
export function layoutThumbnail(preview: SolutionPreview): ThumbnailLayout | null {
	if (preview.nodes.length === 0) return null;

	const boxes = preview.nodes.map((node) => ({
		node,
		rows: node.cols + node.nested_rows,
		height: tableHeight(node.cols + node.nested_rows),
	}));

	const minX = Math.min(...boxes.map(({ node }) => node.x)) - VIEWBOX_PADDING;
	const minY = Math.min(...boxes.map(({ node }) => node.y)) - VIEWBOX_PADDING;
	const maxX = Math.max(...boxes.map(({ node }) => node.x + TABLE_WIDTH)) + VIEWBOX_PADDING;
	const maxY = Math.max(...boxes.map(({ node, height }) => node.y + height)) + VIEWBOX_PADDING;
	const viewBox = { x: minX, y: minY, width: maxX - minX, height: maxY - minY };

	const scale = Math.min(TARGET_WIDTH / viewBox.width, TARGET_HEIGHT / viewBox.height);
	const showRows = ROW_HEIGHT * scale >= MIN_VISIBLE_ROW_PX;

	const tables: ThumbnailTable[] = boxes.map(({ node, rows, height }) => ({
		id: node.id,
		submodel: node.submodel,
		x: node.x,
		y: node.y,
		width: TABLE_WIDTH,
		height,
		rowLines: showRows
			? Array.from(
					{ length: Math.min(rows - 1, MAX_ROW_LINES) },
					(_, index) => node.y + HEADER_HEIGHT + (index + 1) * ROW_HEIGHT,
				)
			: [],
	}));

	const centers = new Map(
		tables.map((table) => [table.id, { x: table.x + table.width / 2, y: table.y + table.height / 2 }]),
	);
	const edges: ThumbnailEdge[] = preview.edges.flatMap((edge) => {
		const source = centers.get(edge.source);
		const target = centers.get(edge.target);
		if (!source || !target) return [];
		return [{ x1: source.x, y1: source.y, x2: target.x, y2: target.y }];
	});

	return {
		viewBox,
		tables,
		edges,
		hiddenTables: Math.max(preview.total_nodes - preview.nodes.length, 0),
	};
}
