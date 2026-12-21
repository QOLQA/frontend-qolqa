import type { TemplateVersion } from "./template";

/** Longer prefixes are sentences, not labels. */
const MAX_LABEL_LENGTH = 24;

/**
 * Short name of a template version for compact places (the picker's compare
 * line): the part of its purpose before the colon ("Normalizada: …" →
 * "Normalizada"). Falls back to the version name when the purpose has no such
 * prefix.
 */
export const versionShortLabel = ({
	name,
	purpose,
}: Pick<TemplateVersion, "name" | "purpose">): string => {
	const colon = purpose.indexOf(":");
	const prefix = colon > 0 ? purpose.slice(0, colon).trim() : "";
	return prefix && prefix.length <= MAX_LABEL_LENGTH ? prefix : name;
};
