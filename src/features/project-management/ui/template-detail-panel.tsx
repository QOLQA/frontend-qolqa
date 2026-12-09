"use client";

import { SolutionThumbnail } from "@fsd/entities/solution";
import type { TemplateDetail } from "@fsd/entities/template";
import { useTranslation } from "@fsd/shared/i18n/use-translation";

interface TemplateDetailPanelProps {
	detail: TemplateDetail;
}

/** Id of the detail title: the labelled scroll region in the picker points at it. */
export const TEMPLATE_DETAIL_TITLE_ID = "template-detail-title";

/** A query is labelled by its first line; the rest is the query body. */
const firstLine = (text: string): string => text.split("\n")[0].trim();

/**
 * Right side of the master-detail picker (design 06): the two schema versions
 * side by side with their thumbnail, purpose and table chips, then the sample
 * queries.
 *
 * The thumbnail is the project one (`entities/solution`), composed here in the
 * feature layer: the template preview has the same shape as `SolutionPreview`,
 * so `entities/template` stays independent of `entities/solution`.
 */
export function TemplateDetailPanel({ detail }: TemplateDetailPanelProps) {
	const { t } = useTranslation();

	const countLabel = (count: number, one: string, many: string) =>
		count === 1 ? t(one) : t(many).replace("{count}", String(count));

	const meta = [
		countLabel(
			detail.versions_count,
			"modals.createFromTemplate.meta.oneVersion",
			"modals.createFromTemplate.meta.manyVersions",
		),
		countLabel(
			detail.tables_count,
			"modals.createFromTemplate.meta.oneTable",
			"modals.createFromTemplate.meta.manyTables",
		),
		countLabel(
			detail.queries_count,
			"modals.createFromTemplate.meta.oneQuery",
			"modals.createFromTemplate.meta.manyQueries",
		),
	].join(t("modals.createFromTemplate.meta.separator"));

	return (
		<div className="flex flex-col gap-3 rounded-xl border border-gray bg-terciary-gray p-3.5">
			<div className="flex items-start justify-between gap-4">
				<div>
					<h4
						id={TEMPLATE_DETAIL_TITLE_ID}
						className="text-base font-semibold leading-[1.3] text-white"
					>
						{detail.name}
					</h4>
					<p className="text-xs leading-[1.3] text-secondary-white">
						{detail.description}
					</p>
				</div>
				<p className="shrink-0 text-[11px] leading-[1.3] text-secondary-white">
					{meta}
				</p>
			</div>

			<div className="grid grid-cols-2 gap-3">
				{detail.versions.map((version, index) => (
					<section
						key={version.name}
						aria-labelledby={`template-version-${index}`}
						className="flex flex-col gap-2 rounded-[10px] border border-gray bg-secondary-gray p-2.5"
					>
						<div className="flex items-center gap-1.5">
							<span
								aria-hidden="true"
								className="size-1.5 shrink-0 rounded-full bg-white"
							/>
							<h5
								id={`template-version-${index}`}
								className="text-xs font-semibold leading-[1.3] text-white"
							>
								{version.name}
							</h5>
							{index === 0 && (
								<span className="ml-auto whitespace-nowrap rounded-full border border-gray px-1.5 py-px text-[10px] leading-[1.4] text-secondary-white">
									{t("modals.createFromTemplate.opensOnCreate")}
								</span>
							)}
						</div>
						<p className="text-[11px] leading-[1.35] text-secondary-white">
							{version.purpose}
						</p>

						<div className="h-28 overflow-hidden rounded-lg border border-gray bg-primary-gray">
							<SolutionThumbnail
								preview={version.preview}
								name={t("modals.createFromTemplate.schemaAlt").replace(
									"{name}",
									version.name,
								)}
								className="h-full w-full"
							/>
						</div>

						<ul className="flex flex-wrap gap-1">
							{version.tables.map((table) => (
								<li
									key={table.name}
									className="inline-flex items-center gap-1 rounded-md border border-gray bg-terciary-gray px-1.5 py-0.5 text-[11px] leading-[1.4] text-white"
								>
									{table.name}{" "}
									<span className="text-[10px] text-secondary-white">
										{table.fields_count}{" "}
										<span className="sr-only">
											{t("modals.createFromTemplate.fields")}
										</span>
									</span>
								</li>
							))}
						</ul>
					</section>
				))}
			</div>

			{detail.queries.length > 0 && (
				<div className="flex flex-col gap-1.5">
					<p className="text-[11px] uppercase leading-[1.3] tracking-[0.04em] text-secondary-white">
						{t("modals.createFromTemplate.queriesLabel")}
					</p>
					<ul className="grid grid-cols-2 gap-x-4 gap-y-1.5">
						{detail.queries.map((query) => (
							<li key={query.full_query} className="min-w-0">
								<p className="text-xs leading-[1.35] text-white">
									{firstLine(query.full_query)}
								</p>
								<p className="text-[10px] leading-[1.45] text-secondary-white">
									{query.collections.join(
										t("modals.createFromTemplate.meta.separator"),
									)}
								</p>
							</li>
						))}
					</ul>
				</div>
			)}
		</div>
	);
}
