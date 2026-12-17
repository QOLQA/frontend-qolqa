"use client";

import { ArrowDown, ArrowUp } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@fsd/shared/ui/dialog";
import { cn } from "@fsd/shared/lib/classnames";
import { useTranslation } from "@fsd/shared/i18n/use-translation";
import { METRIC_GUIDE, type MetricGuideTopic } from "../lib/metric-guide-topics";
import { MetricIllustration } from "./MetricIllustration";

const SWATCH: Record<MetricGuideTopic, string> = {
	completude: "bg-red",
	accessPattern: "bg-blue",
	recoveryCost: "bg-green",
	redundancy: "bg-purple",
	total: "bg-semilighter-gray",
};

type MetricGuideDialogProps = {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	/** The metric whose ⓘ was pressed. */
	topic: MetricGuideTopic;
};

/** Explains one metric of the panel: what it measures, a drawing and whether more or less is better. */
export function MetricGuideDialog({ open, onOpenChange, topic }: MetricGuideDialogProps) {
	const { t } = useTranslation();
	const { direction, parts, hasOutro } = METRIC_GUIDE[topic];
	const base = `metricsGuide.${topic}`;
	const isHigher = direction === "higher";

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent
				overlayClassName="bg-black/80 backdrop-blur-sm"
				onOpenAutoFocus={(event) => {
					// Focus the dialog itself so it is announced without highlighting the close button.
					event.preventDefault();
					if (event.currentTarget instanceof HTMLElement) event.currentTarget.focus();
				}}
				className="max-w-[min(52rem,calc(100%-2rem))]! max-h-[calc(100dvh-2rem)] outline-none grid-rows-[auto_minmax(0,1fr)] gap-0 overflow-hidden border-gray bg-terciary-gray p-0"
			>
				<DialogHeader className="flex-row flex-wrap items-center gap-3 border-b border-gray px-6 pt-5 pb-4 pr-14 text-left">
					<DialogTitle className="flex items-center gap-2 text-h4 font-bold text-white">
						<span className={cn("size-3.5 rounded-[0.1875rem]", SWATCH[topic])} aria-hidden="true" />
						{t(`${base}.name`)}
					</DialogTitle>
					<span
						className={cn(
							"inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold text-[white]",
							isHigher ? "bg-blue" : "bg-green",
						)}
					>
						{isHigher ? (
							<ArrowUp className="size-3" aria-hidden="true" />
						) : (
							<ArrowDown className="size-3" aria-hidden="true" />
						)}
						{t(isHigher ? "metricsGuide.higherIsBetter" : "metricsGuide.lowerIsBetter")}
					</span>
				</DialogHeader>

				<div className="grid grid-cols-[minmax(0,1fr)_minmax(0,22rem)] items-center gap-6 overflow-y-auto px-6 pt-5 pb-6 custom-scrollbar">
					<div className="flex flex-col gap-2.5 text-p text-secondary-white">
						<p>{t(`${base}.intro`)}</p>

						{parts.length > 0 && (
							<ol className="flex flex-col gap-2">
								{parts.map((part, index) => (
									<li key={part} className="flex items-baseline gap-2">
										<span
											className={cn(
												"grid size-5 shrink-0 translate-y-0.5 place-items-center rounded-full text-[0.6875rem] font-bold text-[white]",
												SWATCH[topic],
											)}
											aria-hidden="true"
										>
											{topic === "completude" ? String.fromCharCode(97 + index) : index + 1}
										</span>
										<span>
											<strong className="font-semibold text-white">
												{t(`${base}.parts.${part}.term`)}
											</strong>{" "}
											{t(`${base}.parts.${part}.text`)}
										</span>
									</li>
								))}
							</ol>
						)}

						{hasOutro && <p>{t(`${base}.outro`)}</p>}
					</div>

					<MetricIllustration topic={topic} />
				</div>
			</DialogContent>
		</Dialog>
	);
}
