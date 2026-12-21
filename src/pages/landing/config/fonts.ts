import { Geist, Geist_Mono } from "next/font/google";

export const displayFont = Geist({
	subsets: ["latin"],
	variable: "--font-lp-display",
	display: "swap",
});

export const monoFont = Geist_Mono({
	subsets: ["latin"],
	variable: "--font-lp-mono",
	display: "swap",
});
