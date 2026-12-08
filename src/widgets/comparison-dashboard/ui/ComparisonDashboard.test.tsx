import { describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type {
	ComparisonChartRows,
	CompletudeChartRow,
	MetricChartRow,
} from "@fsd/features/version-comparison";
import { ComparisonDashboard } from "./ComparisonDashboard";

vi.mock("next/navigation", () => ({
	useRouter: () => ({ back: vi.fn() }),
}));

// Recharts needs ResizeObserver/canvas measurements that jsdom does not provide
// (same approach as MetricsPanel.test.tsx). The stubs report the rows they
// receive so the assertions still cover the row threading.
vi.mock("./ModelIntrinsicMetrics", () => ({
	ModelIntrinsicMetrics: ({
		metricsChartData,
	}: {
		metricsChartData: MetricChartRow[];
	}) => (
		<div
			data-testid="metrics-chart"
			data-schemas={metricsChartData.map((row) => row.schema).join(",")}
		/>
	),
}));

vi.mock("./WorkloadDrivenMetric", () => ({
	WorkloadDrivenMetric: ({
		completudeChartData,
	}: {
		completudeChartData: CompletudeChartRow[];
	}) => (
		<div
			data-testid="completude-chart"
			data-schemas={completudeChartData.map((row) => row.schema).join(",")}
		/>
	),
}));

/**
 * The dashboard renders the chart rows the comparison loader computed (T5): it
 * receives them as props, so the page keeps showing the saved-version metrics
 * even when the client stores are empty (e.g. a direct load of /comparison).
 */

const rows: ComparisonChartRows = {
	metricsChartData: [
		{
			schema: "Modelo A",
			access_pattern: 1.6,
			recovery_cost: 4.64,
			redundancy: 0,
			submodels: [
				{
					schema: "e1",
					submodelIndex: 0,
					access_pattern: 1,
					recovery_cost: 3.02,
					redundancy: 0,
				},
			],
		},
		{
			schema: "Modelo B",
			access_pattern: 0,
			recovery_cost: 0,
			redundancy: 0,
		},
	],
	completudeChartData: [
		{
			schema: "Modelo A",
			completude: 66.67,
			submodels: [{ schema: "e1", submodelIndex: 0, completude: 33.33 }],
		},
		{ schema: "Modelo B", completude: 0 },
	],
};

describe("ComparisonDashboard", () => {
	it("renders every version row it receives with its completude", () => {
		render(<ComparisonDashboard {...rows} />);

		const metricsChart = screen.getByTestId("metrics-chart");
		expect(metricsChart.dataset.schemas).toBe("Modelo A,Modelo B");
		expect(screen.getByTestId("completude-chart").dataset.schemas).toBe(
			"Modelo A,Modelo B",
		);
		expect(screen.getByText("Modelo A")).toBeInTheDocument();
		expect(screen.getByText("Modelo B")).toBeInTheDocument();
		// Completude de la versión A (2 de 3 consultas), tal como la calculó el loader.
		expect(screen.getByText("66.67")).toBeInTheDocument();
	});

	it("expands the submodel rows of a version", async () => {
		render(<ComparisonDashboard {...rows} />);

		expect(screen.queryByText("e1")).not.toBeInTheDocument();

		await userEvent.click(screen.getAllByRole("button")[0]);

		expect(screen.getByText("e1")).toBeInTheDocument();
	});

	it("filters the charts by the rows selected in the table", async () => {
		const { container } = render(<ComparisonDashboard {...rows} />);
		const rowSelectors = container.querySelectorAll(
			'[data-tour="comparison-row-select"]',
		);
		expect(rowSelectors).toHaveLength(2);

		await userEvent.click(rowSelectors[1]);

		expect(screen.getByTestId("metrics-chart").dataset.schemas).toBe("Modelo A");
		expect(screen.getByTestId("completude-chart").dataset.schemas).toBe(
			"Modelo A",
		);
		// La tabla comparativa sigue mostrando todas las versiones.
		expect(
			within(screen.getByText("Modelo B").closest("div")!).getByText(
				"Modelo B",
			),
		).toBeInTheDocument();
	});

	it("shows the completude notice and still renders the metrics when completude is unavailable", () => {
		render(
			<ComparisonDashboard
				metricsChartData={rows.metricsChartData}
				completudeChartData={null}
			/>,
		);

		// Aviso traducido (EN por defecto) en lugar del gráfico de completitud.
		expect(screen.getByRole("status")).toHaveTextContent(
			"Query completeness is unavailable right now.",
		);
		expect(screen.queryByTestId("completude-chart")).not.toBeInTheDocument();
		// Las métricas siguen renderizándose tal cual las calculó el loader.
		expect(screen.getByTestId("metrics-chart").dataset.schemas).toBe(
			"Modelo A,Modelo B",
		);
		expect(screen.getByText("Modelo A")).toBeInTheDocument();
		expect(screen.getByText("4.64")).toBeInTheDocument();
		// Nada de datos falsos: la completitud no se muestra como un número.
		expect(screen.queryByText("66.67")).not.toBeInTheDocument();
	});

	it("shows no completude notice when the loader returned the completude rows", () => {
		render(<ComparisonDashboard {...rows} />);

		expect(screen.queryByRole("status")).not.toBeInTheDocument();
		expect(screen.getByTestId("completude-chart")).toBeInTheDocument();
	});
});
