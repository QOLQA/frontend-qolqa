import { QueryItem } from "@fsd/entities/query";
import type { DemoQuery } from "../../config/demo-data";
import { DemoSidebarPanel } from "./demo-sidebar-panel";

/** The queries panel of the app with the real QueryItem, without the "Add Query" button */
export function DemoQueriesPanel({ queries }: { queries: DemoQuery[] }) {
	return (
		<DemoSidebarPanel title="Queries">
			<div className="flex w-full flex-col items-center gap-5">
				{queries.map(({ query, handledInV2 }) => (
					<div key={query._id} data-demo-query className="w-full">
						<QueryItem query={query} isHandled={handledInV2} />
					</div>
				))}
			</div>
		</DemoSidebarPanel>
	);
}
