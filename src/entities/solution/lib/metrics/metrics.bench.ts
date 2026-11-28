import { bench, describe } from "vitest";
import type { Node } from "@xyflow/react";
import type { TableData } from "@fsd/entities/solution";
import { calculateAccessPatternPure, getAccessPattern } from "./accessPattern";
import { calculateRecoveryCostPure, getRecoveryCost } from "./recoveryCost";
import {
	calculateRedundancyMetricsPure,
	getRedundancyMetrics,
} from "./redundancy";
import {
	calculateHandledQueries,
	calculateHandledQueriesPercentage,
} from "./queries";
import {
	LARGE_SCHEMA_PRESET,
	SMALL_SCHEMA_PRESET,
	buildLargeSchema,
	withMovedPositions,
	withStructuralEdit,
	type LargeSchema,
} from "./metrics.large-fixture";

/**
 * Per-metric cost of the metric calculation, measured on the same input in
 * three shapes:
 *
 * - cold: the exported pure function (no cache layer at all).
 * - cached miss: the production wrapper called with an input whose structure
 *   really changed, so it hashes the whole graph and then computes.
 * - cached hit: the production wrapper called with the nodes array that a drag
 *   frame produces (new array, new node identities, same `data`), so it hashes
 *   the whole graph and returns the cached value.
 *
 * `calculateHandledQueriesPercentage` has no pure export (the hash lives inside
 * the function), so its cold cost is the cached-miss measurement.
 * `calculateHandledQueries` is not cached at all, so it always pays the full
 * compute cost, including on a drag frame.
 */

type PreparedSchema = {
	schema: LargeSchema;
	dragFrame: Node<TableData>[];
	structuralEditA: Node<TableData>[];
	structuralEditB: Node<TableData>[];
};

function prepare(preset: typeof LARGE_SCHEMA_PRESET): PreparedSchema {
	const schema = buildLargeSchema(preset);

	return {
		schema,
		dragFrame: withMovedPositions(schema.nodes, 1),
		structuralEditA: withStructuralEdit(schema.nodes, 0),
		structuralEditB: withStructuralEdit(schema.nodes, 1),
	};
}

/** Alternates two structurally different inputs so every call is a cache miss. */
function createMissAlternator(input: PreparedSchema) {
	let call = 0;

	return () => {
		call += 1;
		return call % 2 === 0 ? input.structuralEditA : input.structuralEditB;
	};
}

function benchAccessPattern(label: string, input: PreparedSchema): void {
	const nextMissInput = createMissAlternator(input);

	describe(`${label} → getAccessPattern`, () => {
		bench("cold (calculateAccessPatternPure)", () => {
			calculateAccessPatternPure(input.schema.nodes, input.schema.edges);
		});

		bench("cached miss (structural change: hash + compute)", () => {
			getAccessPattern(nextMissInput(), input.schema.edges);
		});

		bench("cached hit (drag frame: hash only)", () => {
			getAccessPattern(input.dragFrame, input.schema.edges);
		});
	});
}

function benchRecoveryCost(label: string, input: PreparedSchema): void {
	const nextMissInput = createMissAlternator(input);

	describe(`${label} → getRecoveryCost`, () => {
		bench("cold (calculateRecoveryCostPure)", () => {
			calculateRecoveryCostPure(input.schema.nodes, input.schema.edges);
		});

		bench("cached miss (structural change: hash + compute)", () => {
			getRecoveryCost(nextMissInput(), input.schema.edges);
		});

		bench("cached hit (drag frame: hash only)", () => {
			getRecoveryCost(input.dragFrame, input.schema.edges);
		});
	});
}

function benchRedundancy(label: string, input: PreparedSchema): void {
	const nextMissInput = createMissAlternator(input);

	describe(`${label} → getRedundancyMetrics`, () => {
		bench("cold (calculateRedundancyMetricsPure)", () => {
			calculateRedundancyMetricsPure(input.schema.nodes);
		});

		bench("cached miss (structural change: hash + compute)", () => {
			getRedundancyMetrics(nextMissInput());
		});

		bench("cached hit (drag frame: hash only)", () => {
			getRedundancyMetrics(input.dragFrame);
		});
	});
}

function benchHandledQueriesPercentage(
	label: string,
	input: PreparedSchema
): void {
	const nextMissInput = createMissAlternator(input);

	describe(`${label} → calculateHandledQueriesPercentage`, () => {
		bench("cold (cached miss: structural change)", () => {
			calculateHandledQueriesPercentage(
				input.schema.queries,
				nextMissInput(),
				input.schema.edges
			);
		});

		bench("cached hit (drag frame: hash only)", () => {
			calculateHandledQueriesPercentage(
				input.schema.queries,
				input.dragFrame,
				input.schema.edges
			);
		});
	});
}

function benchHandledQueries(label: string, input: PreparedSchema): void {
	describe(`${label} → calculateHandledQueries`, () => {
		bench("cold (uncached, recomputed on every call)", () => {
			calculateHandledQueries(
				input.schema.queries,
				input.schema.nodes,
				input.schema.edges
			);
		});

		bench("drag frame (position-only change, still recomputed)", () => {
			calculateHandledQueries(
				input.schema.queries,
				input.dragFrame,
				input.schema.edges
			);
		});
	});
}

const small = prepare(SMALL_SCHEMA_PRESET);
const large = prepare(LARGE_SCHEMA_PRESET);

// Warm the singleton caches with the base structure so the "cached hit" benches
// measure the hash-only path from their first iteration.
getAccessPattern(large.schema.nodes, large.schema.edges);
getRecoveryCost(large.schema.nodes, large.schema.edges);
getRedundancyMetrics(large.schema.nodes);
calculateHandledQueriesPercentage(
	large.schema.queries,
	large.schema.nodes,
	large.schema.edges
);

const SMALL_LABEL = `small (${SMALL_SCHEMA_PRESET.collections} collections)`;
const LARGE_LABEL = `large (${LARGE_SCHEMA_PRESET.collections} collections)`;

benchAccessPattern(SMALL_LABEL, small);
benchRecoveryCost(SMALL_LABEL, small);
benchRedundancy(SMALL_LABEL, small);
benchHandledQueriesPercentage(SMALL_LABEL, small);
benchHandledQueries(SMALL_LABEL, small);

benchAccessPattern(LARGE_LABEL, large);
benchRecoveryCost(LARGE_LABEL, large);
benchRedundancy(LARGE_LABEL, large);
benchHandledQueriesPercentage(LARGE_LABEL, large);
benchHandledQueries(LARGE_LABEL, large);
