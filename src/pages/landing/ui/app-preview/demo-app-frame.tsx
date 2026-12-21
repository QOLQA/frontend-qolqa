import type { ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import {
	Calendar,
	Chevron,
	DataPie,
	Database,
	Logo,
	Save,
} from "@fsd/shared/ui/icons";
import { cn } from "@fsd/shared/lib/classnames";
import { CANVAS_SURFACE_CLASS } from "./canvas-surface";
import { DuplicateIcon } from "./duplicate-icon";
import { FitStage } from "./fit-stage";

export type DemoRailItem = "database" | "queries" | "metrics";

const RAIL_ITEMS: { id: DemoRailItem; icon: ReactNode }[] = [
	{ id: "database", icon: <Database /> },
	{ id: "queries", icon: <Calendar /> },
	{ id: "metrics", icon: <DataPie /> },
];

interface DemoAppFrameProps {
	version: string;
	projectTitle: string;
	activeRail: DemoRailItem;
	/** Content of the side panel (queries or metrics); none on the database view */
	panel?: ReactNode;
	/** What the canvas shows, scaled to fit */
	canvas: ReactNode;
}

/**
 * The modeling screen of the app at 1280×900: same header, icon rail, side
 * panel and canvas markup as widgets/modeling-header and widgets/modeling-layout.
 */
export function DemoAppFrame({
	version,
	projectTitle,
	activeRail,
	panel,
	canvas,
}: DemoAppFrameProps) {
	return (
		<div className="flex h-[56.25rem] w-[80rem] flex-col overflow-hidden bg-secondary-gray font-OpenSans text-white">
			<header className="relative flex h-16 w-full flex-row items-center bg-secondary-gray p-4 text-white">
				<div className="flex shrink-0 items-center gap-8">
					<Logo className="w-28 text-blue" />
					<div className="flex items-center gap-3">
						<span
							data-demo="version-dropdown"
							className="flex w-[12.5rem] items-center justify-between gap-2 rounded-full border border-gray bg-terciary-gray px-5 py-[0.4375rem] text-h6 !text-white dark:bg-transparent"
						>
							<span className="truncate">{version}</span>
							<ChevronDown className="size-4 shrink-0" />
						</span>
						<DuplicateIcon className="text-icon-muted" />
					</div>
				</div>
				<div className="absolute left-1/2 flex -translate-x-1/2 items-center gap-3">
					<span className="text-h4 text-white">{projectTitle}</span>
					<Chevron className="text-white" />
				</div>
				<div className="ml-auto flex shrink-0">
					<Save className="text-icon-muted" />
				</div>
			</header>

			<div className="flex min-h-0 flex-1">
				<ul className="flex w-[4.5rem] shrink-0 flex-col gap-4 p-2 pt-4">
					{RAIL_ITEMS.map((item) => (
						<li key={item.id}>
							<span
								data-active={item.id === activeRail}
								className="mx-auto flex size-[2.375rem] items-center justify-center rounded-md text-icon-muted data-[active=true]:bg-icon-active-bg data-[active=true]:text-icon-intense [&>svg]:size-5"
							>
								{item.icon}
							</span>
						</li>
					))}
				</ul>

				<div className="flex min-w-0 flex-1 gap-4 py-4 pr-4">
					{panel && <div className="flex w-[27.9375rem] shrink-0">{panel}</div>}
					<FitStage
						paddingRem={3}
						className={cn("min-w-0 flex-1 rounded-2xl", CANVAS_SURFACE_CLASS)}
					>
						{canvas}
					</FitStage>
				</div>
			</div>
		</div>
	);
}
