"use client";

import { useRef, type ReactNode } from "react";
import { cn } from "@fsd/shared/lib/classnames";
import type { FitMode } from "../../lib/fit-scale";
import { useFitScale } from "../../lib/use-fit-scale";

interface FitStageProps {
	children: ReactNode;
	mode?: FitMode;
	paddingRem?: number;
	className?: string;
	contentClassName?: string;
}

/** Renders `children` at their own size and scales them into this box */
export function FitStage({
	children,
	mode = "contain",
	paddingRem = 0,
	className,
	contentClassName,
}: FitStageProps) {
	const containerRef = useRef<HTMLDivElement>(null);
	const contentRef = useRef<HTMLDivElement>(null);
	useFitScale(containerRef, contentRef, { mode, paddingRem });

	return (
		<div ref={containerRef} className={cn("relative overflow-hidden", className)}>
			<div
				ref={contentRef}
				className={cn("absolute top-0 left-0 origin-top-left", contentClassName)}
			>
				{children}
			</div>
		</div>
	);
}
