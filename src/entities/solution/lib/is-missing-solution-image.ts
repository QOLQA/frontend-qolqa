const LEGACY_PLACEHOLDER_HOST = "unknown.es";

/**
 * A project image is missing when the backend sends no value (empty/blank, null
 * or undefined) or when it still points to the legacy `unknown.es` placeholder.
 * Such URLs must never reach `next/image`, otherwise the optimizer tries to
 * download the placeholder host.
 */
export function isMissingSolutionImage(
	src: string | null | undefined,
): boolean {
	const candidate = src?.trim();
	if (!candidate) return true;

	return parseHostname(candidate) === LEGACY_PLACEHOLDER_HOST;
}

function parseHostname(value: string): string | null {
	try {
		return new URL(value).hostname.toLowerCase().replace(/\.$/, "");
	} catch {
		// Not an absolute URL (e.g. a local `/asset.png`): it is not the legacy host.
		return null;
	}
}
