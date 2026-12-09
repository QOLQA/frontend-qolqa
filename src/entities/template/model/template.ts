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
