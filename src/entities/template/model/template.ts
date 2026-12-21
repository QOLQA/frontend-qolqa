/**
 * Template entity types.
 *
 * A template is a ready-to-use project (schema versions plus queries) the user
 * can start from; `slug` is the immutable key the backend accepts in
 * `POST /solutions` (`{ name, template }`), never an `_id`.
 */
export type TemplateListItem = {
	slug: string;
	name: string;
	description: string;
	versions_count: number;
	queries_count: number;
};

/** A table of a template version, with the number of fields it declares. */
export type TemplateTable = {
	name: string;
	fields_count: number;
};

/**
 * One table of a version's thumbnail: canvas position, submodel index and row
 * counts. Same shape as the project thumbnail (`SolutionPreview`) so the
 * feature layer can draw it with `SolutionThumbnail` without this entity
 * depending on `entities/solution`.
 */
export type TemplatePreviewNode = {
	id: string;
	x: number;
	y: number;
	submodel: number;
	cols: number;
	nested_rows: number;
};

/** A relationship line between two thumbnail tables. */
export type TemplatePreviewEdge = {
	source: string;
	target: string;
};

/** Structure-only summary of a version's diagram; the SVG is drawn by the front. */
export type TemplatePreview = {
	nodes: TemplatePreviewNode[];
	edges: TemplatePreviewEdge[];
	total_nodes: number;
};

export type TemplateVersion = {
	name: string;
	purpose: string;
	tables: TemplateTable[];
	preview: TemplatePreview;
};

/** A sample query the created project ships with. */
export type TemplateQuery = {
	full_query: string;
	collections: string[];
};

/** `GET /templates/:slug` — the detail the master-detail picker renders. */
export type TemplateDetail = {
	slug: string;
	name: string;
	description: string;
	versions_count: number;
	queries_count: number;
	tables_count: number;
	versions: TemplateVersion[];
	queries: TemplateQuery[];
};
