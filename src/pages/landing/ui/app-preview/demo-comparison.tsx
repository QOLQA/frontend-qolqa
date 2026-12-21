import { ComparisonDashboard } from "@fsd/widgets/comparison-dashboard";
import { ECOMMERCE_COMPARISON } from "../../config/demo-metrics";

/** The real statistics screen with the two versions of the E-commerce template */
export function DemoComparison() {
	return (
		<div className="w-[90rem] bg-secondary-gray p-4 font-OpenSans text-white [&_*]:[scrollbar-width:none]">
			<ComparisonDashboard {...ECOMMERCE_COMPARISON} />
		</div>
	);
}
