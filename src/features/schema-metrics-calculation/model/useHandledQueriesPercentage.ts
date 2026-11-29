"use client";

import { useQueriesStore } from "@fsd/entities/query";
import { useSolutionStore } from "@fsd/entities/solution";
import { useShallow } from "zustand/react/shallow";
import { useMemo } from "react";
import { calculateHandledQueriesPercentage } from "@fsd/entities/solution/lib/metrics";
import { useStructuralNodes } from "./useStructuralNodes";

export function useHandledQueriesPercentage(): number {
	const queries = useQueriesStore((state) => state.queries);
	const nodes = useStructuralNodes();
	const edges = useSolutionStore(useShallow((state) => state.edges));

	return useMemo(
		() => calculateHandledQueriesPercentage(queries, nodes, edges),
		[queries, nodes, edges]
	);
}
