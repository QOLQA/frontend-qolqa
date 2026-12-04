/**
 * Solution entity types for list/grid views
 */

/** A table of the thumbnail: canvas position, submodel index and row counts. */
export type SolutionPreviewNode = {
	id: string;
	x: number;
	y: number;
	submodel: number;
	cols: number;
	nested_rows: number;
};

/** A relationship line between two thumbnail tables. */
export type SolutionPreviewEdge = {
	source: string;
	target: string;
};

/**
 * Structure-only summary of the last saved diagram, built by the backend when
 * a version is saved. `total_nodes` counts every table, so it can exceed
 * `nodes.length` when the backend capped the preview.
 */
export type SolutionPreview = {
	nodes: SolutionPreviewNode[];
	edges: SolutionPreviewEdge[];
	total_nodes: number;
};

export interface SolutionListItem {
	_id: string;
	name: string;
	src_img?: string;
	last_updated_at?: string;
	/** Null until a version has been saved. */
	preview?: SolutionPreview | null;
	submodels?: unknown;
	queries?: unknown;
}
