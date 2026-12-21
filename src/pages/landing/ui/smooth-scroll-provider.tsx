"use client";

import { useEffect, type ReactNode } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/** Share of the remaining distance covered each frame: lower glides longer */
const LENIS_LERP = 0.1;
const TOUCH_MULTIPLIER = 1.8;
/** Anchor jumps stop below the fixed header */
const ANCHOR_OFFSET_REM = -5;

/** Lenis smooth scroll synced with ScrollTrigger; also smooths the in-page links */
export function SmoothScrollProvider({ children }: { children: ReactNode }) {
	useEffect(() => {
		const rem = Number.parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;

		const lenis = new Lenis({
			lerp: LENIS_LERP,
			smoothWheel: true,
			touchMultiplier: TOUCH_MULTIPLIER,
			anchors: { offset: ANCHOR_OFFSET_REM * rem },
		});

		lenis.on("scroll", ScrollTrigger.update);
		const tick = (time: number) => lenis.raf(time * 1000);
		gsap.ticker.add(tick);
		gsap.ticker.lagSmoothing(0);

		return () => {
			gsap.ticker.remove(tick);
			lenis.destroy();
		};
	}, []);

	return <>{children}</>;
}
