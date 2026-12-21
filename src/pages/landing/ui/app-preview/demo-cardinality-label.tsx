import { Trash } from "lucide-react";

/** Same markup as the canvas' CardinalityLabel (features/schema-modeling), without its actions */
export function DemoCardinalityLabel({ cardinality }: { cardinality: string }) {
	return (
		<div
			data-demo-edge-label
			className="flex size-full items-center justify-center gap-2"
		>
			<span className="rounded bg-terciary-gray px-2 py-1 text-p-lg text-lighter-gray">
				{cardinality}
			</span>
			<span className="flex size-8 items-center justify-center rounded bg-terciary-gray text-lighter-gray">
				<Trash className="size-4" />
			</span>
		</div>
	);
}
