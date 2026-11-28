import { bench, describe } from "vitest";
import { getAccessPattern } from "./accessPattern";
import { getRecoveryCost } from "./recoveryCost";
import { getRedundancyMetrics } from "./redundancy";
import {
	calculateHandledQueries,
	calculateHandledQueriesPercentage,
} from "./queries";
import {
	LARGE_SCHEMA_PRESET,
	SMALL_SCHEMA_PRESET,
	buildLargeSchema,
	type LargeSchema,
} from "./metrics.large-fixture";

/**
 * Per-metric cost of the metric calculation, measured on the deterministic
 * fixtures of `metrics.large-fixture.ts`.
 *
 * One variant per metric: the exported function the app calls, which computes
 * directly. The former "cached hit" / "cached miss" variants disappeared with
 * the module-level singleton caches (T2): re-hashing the whole graph with
 * `JSON.stringify` cost 12-15x the real computation (L10), so the cache was
 * pure overhead on top of the compute. Recompute decisions now live in the
 * consumer hooks (`useStructuralNodes`), not in this library.
 */

const SMALL_LABEL = `small (${SMALL_SCHEMA_PRESET.collections} collections)`;
const LARGE_LABEL = `large (${LARGE_SCHEMA_PRESET.collections} collections)`;

function benchMetrics(label: string, schema: LargeSchema): void {
	describe(`${label} → getAccessPattern`, () => {
		bench("direct call", () => {
			getAccessPattern(schema.nodes, schema.edges);
		});
	});

	describe(`${label} → getRecoveryCost`, () => {
		bench("direct call", () => {
			getRecoveryCost(schema.nodes, schema.edges);
		});
	});

	describe(`${label} → getRedundancyMetrics`, () => {
		bench("direct call", () => {
			getRedundancyMetrics(schema.nodes);
		});
	});

	describe(`${label} → calculateHandledQueriesPercentage`, () => {
		bench("direct call", () => {
			calculateHandledQueriesPercentage(
				schema.queries,
				schema.nodes,
				schema.edges
			);
		});
	});

	describe(`${label} → calculateHandledQueries`, () => {
		bench("direct call", () => {
			calculateHandledQueries(schema.queries, schema.nodes, schema.edges);
		});
	});
}

benchMetrics(SMALL_LABEL, buildLargeSchema(SMALL_SCHEMA_PRESET));
benchMetrics(LARGE_LABEL, buildLargeSchema(LARGE_SCHEMA_PRESET));
