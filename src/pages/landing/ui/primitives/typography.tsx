import type { ReactNode } from "react";
import { cn } from "@fsd/shared/lib/classnames";

/** Display type of the landing (Geist), never applied to the app screens */
export const DISPLAY_CLASS =
	"font-(family-name:--font-lp-display) font-semibold tracking-[-0.035em] text-(--lp-strong)";

export const MONO_CLASS = "font-(family-name:--font-lp-mono)";

export const DOT_GRID_CLASS =
	"bg-[radial-gradient(var(--lp-dot)_0.0625rem,transparent_0.0625rem)] bg-size-[1.5rem_1.5rem]";

export const WRAP_CLASS = "mx-auto w-[min(76rem,100%-3rem)]";

export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
	return (
		<span
			className={cn(
				MONO_CLASS,
				"inline-flex items-center gap-2 text-xs uppercase tracking-[0.08em] text-(--lp-blue-ink) before:h-px before:w-5 before:bg-current",
				className,
			)}
		>
			{children}
		</span>
	);
}

export function SectionTitle({ children, className }: { children: ReactNode; className?: string }) {
	return (
		<h2
			className={cn(
				DISPLAY_CLASS,
				"mt-4 max-w-[18ch] text-[clamp(2.25rem,4.6vw,4rem)]/[1.02]",
				className,
			)}
		>
			{children}
		</h2>
	);
}

export function Lead({ children, className }: { children: ReactNode; className?: string }) {
	return (
		<p className={cn("mt-5 max-w-[38rem] text-lg text-(--lp-text2)", className)}>
			{children}
		</p>
	);
}
