import type { ReactNode } from "react";
import { cn } from "@fsd/shared/lib/classnames";

interface BrowserWindowProps {
	tab: string;
	children: ReactNode;
	className?: string;
	bodyClassName?: string;
	/** Decorations over the screen (cursor, callouts); they stay out of `inert` */
	overlay?: ReactNode;
}

/** Browser-like frame around a non-interactive app screen */
export function BrowserWindow({
	tab,
	children,
	className,
	bodyClassName,
	overlay,
}: BrowserWindowProps) {
	return (
		<div
			role="img"
			aria-label={tab}
			className={cn(
				"relative overflow-hidden rounded-[0.875rem] border border-(--lp-line) bg-(--lp-s1) shadow-(--lp-shadow)",
				className,
			)}
		>
			<div className="flex h-9 items-center gap-2 border-b border-(--lp-line) bg-(--lp-s2) px-3.5 text-xs text-(--lp-muted)">
				<span className="mr-2 flex gap-1.5" aria-hidden="true">
					<i className="size-2.5 rounded-full bg-(--lp-line)" />
					<i className="size-2.5 rounded-full bg-(--lp-line)" />
					<i className="size-2.5 rounded-full bg-(--lp-line)" />
				</span>
				<span className="rounded-md bg-(--lp-s4) px-2.5 py-[0.1875rem] text-(--lp-text)">
					{tab}
				</span>
			</div>
			<div className={cn("relative", bodyClassName)}>
				<div inert>{children}</div>
				{overlay}
			</div>
		</div>
	);
}
