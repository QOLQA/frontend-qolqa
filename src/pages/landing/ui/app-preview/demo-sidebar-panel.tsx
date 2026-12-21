import type { ReactNode } from "react";
import { Button } from "@fsd/shared/ui/button";

interface DemoSidebarPanelProps {
	title: string;
	action?: string;
	children: ReactNode;
}

/** Same markup as the side panel of the modeling screen (widgets/modeling-layout) */
export function DemoSidebarPanel({ title, action, children }: DemoSidebarPanelProps) {
	return (
		<div className="flex h-full flex-1 flex-col gap-y-4 rounded-2xl border border-gray bg-terciary-gray p-9 text-white dark:border-transparent dark:bg-cuartenary-gray">
			<div className="flex flex-col gap-3.5 border-b border-gray py-4">
				<div className="flex w-full items-center justify-between">
					<div className="text-h3 font-medium text-white">{title}</div>
					{action && (
						<Button
							variant="outline"
							type="button"
							tabIndex={-1}
							className="w-fit border border-gray bg-primary-gray text-h3 text-white dark:border-none dark:bg-gray"
						>
							{action}
						</Button>
					)}
				</div>
			</div>
			<div className="h-full min-h-0 overflow-hidden rounded-2xl">{children}</div>
		</div>
	);
}
