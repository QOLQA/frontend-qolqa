"use client";

import { Info } from "lucide-react";
import { cn } from "@fsd/shared/lib/classnames";
import { useTranslation } from "@fsd/shared/i18n/use-translation";

type MetricInfoButtonProps = {
	/** Display name of the metric, used in the accessible label. */
	metricName: string;
	onClick: () => void;
	className?: string;
};

/** The ⓘ next to a metric: opens the explanation of what it measures. */
export function MetricInfoButton({ metricName, onClick, className }: MetricInfoButtonProps) {
	const { t } = useTranslation();

	return (
		<button
			type="button"
			onClick={onClick}
			aria-label={t("metricsGuide.openInfo").replace("{metric}", metricName)}
			className={cn(
				"inline-grid size-4 shrink-0 cursor-pointer place-items-center rounded-full opacity-70 transition-opacity hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current",
				className,
			)}
		>
			<Info className="size-[0.9375rem]" aria-hidden="true" />
		</button>
	);
}
