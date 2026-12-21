import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@fsd/shared/lib/classnames";

type LandingButtonVariant = "primary" | "ghost";

interface LandingButtonProps {
	href: string;
	children: ReactNode;
	variant?: LandingButtonVariant;
	size?: "md" | "sm";
	magnetic?: boolean;
	className?: string;
}

const VARIANT_CLASS: Record<LandingButtonVariant, string> = {
	primary:
		"bg-(--lp-blue) text-[#fff] shadow-[inset_0_0_0_0.0625rem_rgba(110,168,255,0.25),0_0.75rem_2rem_-0.5rem_rgba(0,82,204,0.65)] hover:bg-[#0a5fe0]",
	ghost:
		"border-(--lp-line) bg-(--lp-glass) text-(--lp-text) backdrop-blur-md hover:border-(--lp-muted)",
};

export function LandingButton({
	href,
	children,
	variant = "primary",
	size = "md",
	magnetic = false,
	className,
}: LandingButtonProps) {
	return (
		<Link
			href={href}
			data-magnetic={magnetic || undefined}
			className={cn(
				"relative inline-flex items-center gap-2.5 rounded-[0.625rem] border border-transparent font-semibold will-change-transform [&_svg]:size-4",
				size === "md" ? "h-12 px-[1.375rem] text-[0.9375rem]" : "h-10 px-4 text-sm",
				VARIANT_CLASS[variant],
				className,
			)}
		>
			{children}
		</Link>
	);
}
