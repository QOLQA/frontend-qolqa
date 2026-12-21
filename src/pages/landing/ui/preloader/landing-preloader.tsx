"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { Logo } from "@fsd/shared/ui/icons";
import { createPreloaderAnimation } from "./animation";

/** Covers the page until fonts and the scaled app previews are in place */
export function LandingPreloader() {
	const rootRef = useRef<HTMLDivElement>(null);

	useGSAP(() => {
		if (rootRef.current) return createPreloaderAnimation(rootRef.current);
	}, { scope: rootRef });

	return (
		<div
			ref={rootRef}
			aria-hidden="true"
			className="fixed inset-0 z-[100] grid place-items-center bg-(--lp-bg)"
		>
			<div className="flex flex-col items-center gap-6">
				<div data-preloader="logo">
					<Logo className="h-8 w-auto text-(--lp-blue-ink)" />
				</div>
				<div className="h-px w-32 overflow-hidden bg-(--lp-line)">
					<i data-preloader="bar" className="block h-full w-full origin-left scale-x-0 bg-(--lp-blue)" />
				</div>
			</div>
		</div>
	);
}
