"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { ArrowRight } from "lucide-react";
import { TableNodeContent } from "@fsd/entities/table";
import { useLandingTranslation } from "../../model/landing-locale";
import { cn } from "@fsd/shared/lib/classnames";
import { ECOMMERCE_V1 } from "../../config/demo-data";
import { LOGIN_ROUTE } from "../../config/links";
import { FitStage } from "../app-preview/fit-stage";
import { LandingButton } from "../primitives/landing-button";
import { DISPLAY_CLASS, DOT_GRID_CLASS, WRAP_CLASS } from "../primitives/typography";
import { createFinalAnimation } from "./animation";

/** Real nodes of the E-commerce template floating around the call to action */
const FLOATING_NODES = [
	{ label: "customers", className: "top-[9%] left-[3%]" },
	{ label: "payments", className: "top-[7%] right-[3%]" },
	{ label: "products", className: "bottom-[5%] left-[11%]" },
	{ label: "order_items", className: "right-[11%] bottom-[6%]" },
];

export function FinalCtaSection() {
	const { t } = useLandingTranslation();
	const rootRef = useRef<HTMLElement>(null);

	useGSAP(() => {
		if (!rootRef.current) return;
		return createFinalAnimation(rootRef.current);
	}, { scope: rootRef });

	return (
		<section ref={rootRef} className="relative overflow-hidden py-48 text-center">
			<div className={cn("absolute inset-0 [mask-image:radial-gradient(ellipse_55%_60%_at_50%_50%,#000_20%,transparent_75%)]", DOT_GRID_CLASS)} />
			<div
				data-final="glow"
				className="pointer-events-none absolute top-1/2 left-1/2 h-[30rem] w-[52rem] -translate-1/2 bg-[radial-gradient(ellipse,rgba(0,82,204,0.28),transparent_65%)]"
			/>

			{FLOATING_NODES.map((floating) => {
				const node = ECOMMERCE_V1.nodes.find((candidate) => candidate.table.label === floating.label);
				if (!node) return null;
				return (
					<div
						key={floating.label}
						data-final="node"
						inert
						className={cn("absolute hidden w-[8.5rem] drop-shadow-[0_1.25rem_2rem_rgba(0,0,0,0.45)] tablet:block", floating.className)}
					>
						<FitStage mode="width">
							<TableNodeContent data={node.table} id={node.table.id} />
						</FitStage>
					</div>
				);
			})}

			<div className={cn(WRAP_CLASS, "relative")}>
				<h2 data-final="title" className={cn(DISPLAY_CLASS, "mx-auto max-w-[14ch] text-[clamp(2.75rem,6.6vw,6rem)]/[1.02]")}>
					{t("landing.final.title")}
				</h2>
				<p className="mx-auto mt-6 max-w-[32rem] text-lg text-(--lp-text2)">{t("landing.final.text")}</p>
				<div className="mt-10 flex justify-center">
					<LandingButton href={LOGIN_ROUTE} magnetic>
						{t("landing.final.cta")}
						<ArrowRight />
					</LandingButton>
				</div>
			</div>
		</section>
	);
}
