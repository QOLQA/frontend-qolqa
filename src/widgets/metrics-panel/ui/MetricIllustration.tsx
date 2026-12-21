"use client";

import type { ReactNode } from "react";
import { useTranslation } from "@fsd/shared/i18n/use-translation";
import type { MetricGuideTopic } from "../lib/metric-guide-topics";

type Translate = (path: string) => string;

const BOX = "fill-terciary-gray stroke-semilighter-gray";
const INNER_BOX = "fill-cuartenary-gray stroke-semilighter-gray";
const LABEL = "fill-white";
const MUTED = "fill-lighter-gray";
const DASHED = "stroke-lighter-gray";

/** Small drawing that shows what makes a metric go up or down. */
export function MetricIllustration({ topic }: { topic: MetricGuideTopic }) {
	const { t } = useTranslation();
	const tl: Translate = (key) => t(`metricsGuide.illustration.${key}`);

	const drawings: Record<MetricGuideTopic, ReactNode> = {
		completude: <CompletudeDrawing tl={tl} />,
		accessPattern: <AccessPatternDrawing tl={tl} />,
		recoveryCost: <RecoveryCostDrawing tl={tl} />,
		redundancy: <RedundancyDrawing tl={tl} />,
		total: <TotalDrawing tl={tl} />,
	};

	return <div className="rounded-lg bg-secondary-gray p-3">{drawings[topic]}</div>;
}

function CompletudeDrawing({ tl }: { tl: Translate }) {
	return (
		<svg viewBox="0 0 320 190" className="h-auto w-full" aria-hidden="true">
			<text x="6" y="14" className={MUTED} fontSize="10">{tl("queryUses")}</text>
			<text x="6" y="44" className={MUTED} fontSize="10" fontWeight="700">a</text>
			<rect x="20" y="28" width="76" height="24" rx="5" className="fill-terciary-gray stroke-green" />
			<text x="30" y="44" className={LABEL} fontSize="11">orders</text>
			<line x1="96" y1="40" x2="134" y2="40" className={DASHED} strokeDasharray="4 3" />
			<rect x="134" y="28" width="80" height="24" rx="5" className="fill-terciary-gray stroke-green" />
			<text x="144" y="44" className={LABEL} fontSize="11">payments</text>
			<text x="224" y="45" className="fill-green" fontSize="12" fontWeight="700">✓ {tl("line")}</text>
			<text x="6" y="96" className={MUTED} fontSize="10" fontWeight="700">b</text>
			<rect x="20" y="66" width="194" height="52" rx="5" className="fill-terciary-gray stroke-green" />
			<text x="30" y="82" className={LABEL} fontSize="11">orders</text>
			<rect x="112" y="76" width="92" height="32" rx="4" className="fill-cuartenary-gray stroke-green" />
			<text x="122" y="96" className={LABEL} fontSize="11">payments</text>
			<text x="224" y="96" className="fill-green" fontSize="12" fontWeight="700">✓ {tl("nested")}</text>
			<rect x="20" y="138" width="76" height="24" rx="5" className="fill-terciary-gray stroke-red" />
			<text x="30" y="154" className={LABEL} fontSize="11">orders</text>
			<rect x="134" y="138" width="80" height="24" rx="5" className="fill-terciary-gray stroke-red" />
			<text x="144" y="154" className={LABEL} fontSize="11">payments</text>
			<text x="224" y="155" className="fill-red" fontSize="12" fontWeight="700">✕ {tl("apart")}</text>
			<text x="20" y="182" className={MUTED} fontSize="10">{tl("apartNote")}</text>
		</svg>
	);
}

function StepBadge({ x, y, label, className }: { x: number; y: number; label: string; className: string }) {
	return (
		<g>
			<circle cx={x} cy={y} r="8" className={className} />
			<text x={x} y={y + 3.5} textAnchor="middle" className="fill-[white]" fontSize="9" fontWeight="700">
				{label}
			</text>
		</g>
	);
}

function AccessPatternDrawing({ tl }: { tl: Translate }) {
	return (
		<svg viewBox="0 0 320 200" className="h-auto w-full" aria-hidden="true">
			<StepBadge x={12} y={12} label="1" className="fill-blue" />
			<text x="26" y="16" className={MUTED} fontSize="10">{tl("nesting")}</text>
			<rect x="6" y="28" width="140" height="130" rx="6" className="fill-terciary-gray stroke-blue" />
			<text x="14" y="44" className={LABEL} fontSize="11" fontWeight="700">orders</text>
			<rect x="16" y="52" width="120" height="96" rx="5" className={INNER_BOX} />
			<text x="24" y="68" className={LABEL} fontSize="10">customer</text>
			<rect x="26" y="76" width="100" height="62" rx="4" className={BOX} />
			<text x="32" y="92" className={LABEL} fontSize="10">address</text>
			<text x="150" y="70" className="fill-blue" fontSize="11" fontWeight="700">+1</text>
			<text x="150" y="96" className="fill-blue" fontSize="11" fontWeight="700">+1</text>
			<text x="6" y="176" className="fill-blue" fontSize="10" fontWeight="700">{tl("extraLevels")}</text>
			<text x="6" y="190" className={MUTED} fontSize="9">{tl("firstLevel")}</text>

			<StepBadge x={190} y={12} label="2" className="fill-blue" />
			<text x="204" y="16" className={MUTED} fontSize="10">{tl("relations")}</text>
			<g className={DASHED} strokeDasharray="4 3">
				<line x1="236" y1="84" x2="206" y2="50" />
				<line x1="276" y1="84" x2="290" y2="50" />
				<line x1="253" y1="110" x2="253" y2="142" />
			</g>
			<rect x="218" y="84" width="70" height="26" rx="5" className="fill-terciary-gray stroke-blue" />
			<text x="230" y="101" className={LABEL} fontSize="11">orders</text>
			<rect x="180" y="34" width="52" height="16" rx="3" className="fill-cuartenary-gray" />
			<text x="186" y="46" className={MUTED} fontSize="9">customers</text>
			<rect x="262" y="34" width="52" height="16" rx="3" className="fill-cuartenary-gray" />
			<text x="268" y="46" className={MUTED} fontSize="9">payments</text>
			<rect x="226" y="142" width="54" height="16" rx="3" className="fill-cuartenary-gray" />
			<text x="231" y="154" className={MUTED} fontSize="9">products</text>
			<text x="200" y="176" className="fill-blue" fontSize="10" fontWeight="700">{tl("relationCount")}</text>
			<text x="200" y="190" className={MUTED} fontSize="9">{tl("mostLinked")}</text>
		</svg>
	);
}

function RecoveryCostDrawing({ tl }: { tl: Translate }) {
	const attributes: { y: number; name: string }[] = [
		{ y: 44, name: "id" },
		{ y: 60, name: "status" },
		{ y: 76, name: "total" },
	];
	const nestedAttributes: { y: number; name: string }[] = [
		{ y: 124, name: "product" },
		{ y: 140, name: "quantity" },
	];

	return (
		<svg viewBox="0 0 320 190" className="h-auto w-full" aria-hidden="true">
			<rect x="6" y="6" width="160" height="176" rx="6" className="fill-terciary-gray stroke-green" />
			<text x="16" y="24" className={LABEL} fontSize="11" fontWeight="700">orders</text>
			{attributes.map(({ y, name }) => (
				<g key={name}>
					<text x="16" y={y} className={LABEL} fontSize="10">{name}</text>
					<StepBadge x={150} y={y - 4} label="1" className="fill-green" />
				</g>
			))}
			<rect x="14" y="88" width="144" height="86" rx="5" className="fill-cuartenary-gray stroke-green" />
			<text x="22" y="104" className={LABEL} fontSize="10" fontWeight="700">items</text>
			<text x="52" y="104" className={MUTED} fontSize="9">{tl("nestedTag")}</text>
			<StepBadge x={142} y={100} label="2" className="fill-green" />
			{nestedAttributes.map(({ y, name }) => (
				<g key={name}>
					<text x="22" y={y} className={LABEL} fontSize="10">{name}</text>
					<StepBadge x={142} y={y - 4} label="1" className="fill-green" />
				</g>
			))}
			<text x="184" y="40" className={LABEL} fontSize="11">1 · {tl("attributeCount")}</text>
			<text x="184" y="64" className={LABEL} fontSize="11">2 · {tl("nestedCount")}</text>
			<text x="184" y="88" className={LABEL} fontSize="11">3 · {tl("plusAccess")}</text>
			<text x="198" y="102" className={LABEL} fontSize="11">{tl("pattern")}</text>
			<line x1="184" y1="114" x2="310" y2="114" className="stroke-semilighter-gray" />
			<text x="184" y="134" className="fill-green" fontSize="11" fontWeight="700">{tl("resultLine1")}</text>
			<text x="184" y="150" className="fill-green" fontSize="11" fontWeight="700">{tl("resultLine2")}</text>
		</svg>
	);
}

function RedundancyDrawing({ tl }: { tl: Translate }) {
	return (
		<svg viewBox="0 0 320 110" className="h-auto w-full" aria-hidden="true">
			<rect x="6" y="8" width="150" height="74" rx="6" className="fill-terciary-gray stroke-purple" />
			<text x="16" y="26" className={LABEL} fontSize="11" fontWeight="700">orders</text>
			<rect x="18" y="36" width="126" height="34" rx="4" className="fill-cuartenary-gray stroke-purple" />
			<text x="28" y="57" className={LABEL} fontSize="11">customers</text>
			<rect x="180" y="36" width="126" height="34" rx="4" className="fill-terciary-gray stroke-purple" />
			<text x="190" y="57" className={LABEL} fontSize="11">customers</text>
			<text x="6" y="102" className="fill-purple" fontSize="11" fontWeight="700">{tl("repeatedName")}</text>
		</svg>
	);
}

function TotalDrawing({ tl }: { tl: Translate }) {
	return (
		<svg viewBox="0 0 320 60" className="h-auto w-full" aria-hidden="true">
			<rect x="6" y="12" width="30" height="24" rx="3" className="fill-blue" />
			<rect x="36" y="12" width="190" height="24" className="fill-green" />
			<rect x="226" y="12" width="22" height="24" rx="3" className="fill-purple" />
			<text x="258" y="29" className={LABEL} fontSize="12" fontWeight="700">{tl("total")}</text>
			<text x="6" y="52" className={MUTED} fontSize="9">{tl("access")}</text>
			<text x="104" y="52" className={MUTED} fontSize="9">{tl("recovery")}</text>
			<text x="216" y="52" className={MUTED} fontSize="9">{tl("redundancyShort")}</text>
		</svg>
	);
}
