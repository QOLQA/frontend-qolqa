"use client";

import { useSolutionStore, type StatType } from "@fsd/entities/solution";
import { useShallow } from "zustand/react/shallow";
import { useMemo } from "react";
import { calculateMetricsSummary } from "@fsd/entities/solution/lib/metrics";
import { useStructuralNodes } from "./useStructuralNodes";

export function useMetricsSummary(): StatType[] {
  const nodes = useStructuralNodes();
  const edges = useSolutionStore(useShallow((state) => state.edges));

  return useMemo(() => {
    // Un solo pase: el access pattern se calcula una vez y el recovery cost lo
    // reutiliza (T3, odd/tasks/optimize-metrics-calculation.md).
    const summary = calculateMetricsSummary(nodes, edges);

    return [
      {
        id: "accessPattern",
        name: "Access Pattern",
        value: summary.accessPattern,
        color: "var(--metric-access)",
        surface: "var(--metric-access-surface)",
        foreground: "var(--metric-access-foreground)",
      },
      {
        id: "recoveryCost",
        name: "Recovery Cost",
        value: summary.recoveryCost,
        color: "var(--metric-recovery)",
        surface: "var(--metric-recovery-surface)",
        foreground: "var(--metric-recovery-foreground)",
      },
      {
        id: "redundancy",
        name: "Redundancy",
        value: summary.redundancy,
        color: "var(--metric-redundancy)",
        surface: "var(--metric-redundancy-surface)",
        foreground: "var(--metric-redundancy-foreground)",
      },
    ];
  }, [nodes, edges]);
}
