import { AppNav } from "@/components/AppNav";
import { BaselineSimulationChart, DeltaBarChart } from "@/components/Charts";
import { SectionHeader } from "@/components/SectionHeader";
import { StatusPill } from "@/components/StatusPill";
import { API_BASE_URL, tryFetchApi } from "@/lib/api";

type ScenarioSummary = Record<
  string,
  {
    mean_delta: number;
    median_delta: number;
  }
>;

type CounterfactualSummary = {
  method: string;
  scenarios: Record<string, ScenarioSummary>;
};

type CounterfactualRow = {
  patient_id: string;
  site_id: string;
  scenario: string;
  [column: string]: string | number;
};

type CounterfactualResponse = {
  count: number;
  items: CounterfactualRow[];
};

function labelize(value: string) {
  return value
    .replaceAll("_", " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function scenarioCopy(scenario: string) {
  const copy: Record<string, string> = {
    improve_activity:
      "Adds weekly activity and reduces sedentary time to simulate a movement-focused intervention.",
    improve_sleep_and_stress:
      "Improves sleep quality while reducing stress exposure to simulate recovery-focused change.",
    improve_diet:
      "Improves diet quality and reduces alcohol exposure to simulate nutrition-focused change.",
  };

  return copy[scenario] ?? "Lifestyle counterfactual scenario.";
}

function topScenarioDeltas(metrics: ScenarioSummary) {
  return Object.entries(metrics)
    .sort(([, a], [, b]) => Math.abs(b.mean_delta) - Math.abs(a.mean_delta))
    .slice(0, 4);
}

function topPatientDeltas(row: CounterfactualRow) {
  return Object.entries(row)
    .filter(([column]) => column.endsWith("_delta"))
    .map(([column, value]) => ({
      disease: labelize(column.replace("_delta", "")),
      delta: Number(value),
    }))
    .sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta))
    .slice(0, 4);
}

export default async function SimulationsPage() {
  const [summary, simulations] = await Promise.all([
    tryFetchApi<CounterfactualSummary>("/causal/counterfactual-summary"),
    tryFetchApi<CounterfactualResponse>("/causal/counterfactuals?limit=9"),
  ]);

  const scenarios = Object.entries(summary?.scenarios ?? {});
  const patientRows = simulations?.items ?? [];
  const featuredScenario = scenarios[0];
  const featuredScenarioChartData = featuredScenario
    ? topScenarioDeltas(featuredScenario[1]).map(([disease, metric]) => ({
        name: labelize(disease).split(" ").slice(0, 2).join(" "),
        delta: metric.mean_delta,
      }))
    : [];
  const firstSimulation = patientRows[0];
  const baselineSimulationData = firstSimulation
    ? Object.entries(firstSimulation)
        .filter(([column]) => column.endsWith("_baseline"))
        .slice(0, 6)
        .map(([column, baseline]) => {
          const disease = column.replace("_baseline", "");
          const simulated = firstSimulation[`${disease}_simulated`];

          return {
            name: labelize(disease).split(" ").slice(0, 2).join(" "),
            baseline: Number(baseline),
            simulated: Number(simulated),
          };
        })
    : [];

  return (
    <main className="min-h-screen bg-[#eef4ef] px-6 py-8 text-[#10251b] md:px-10">
      <section className="mx-auto max-w-7xl">
        <AppNav badge="Counterfactual Lab" />

        <header className="mt-12 grid gap-8 lg:grid-cols-[1fr_0.72fr]">
          <SectionHeader
            eyebrow="Counterfactual Simulation"
            title="Show what could change if lifestyle patterns changed."
            description="This is the demo's most visual explanation layer: TwinCausal starts with predicted disease-risk vectors, applies synthetic lifestyle-change scenarios, and shows baseline versus simulated risk shifts."
          />

          <aside className="rounded-[2rem] bg-[#10251b] p-6 text-white shadow-2xl shadow-[#173f2a]/15">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-[#a8c5b3]">
                  Simulation Engine
                </p>
                <h2 className="mt-3 text-3xl font-black tracking-[-0.04em]">
                  {summary?.method.replaceAll("_", " ") ??
                    "Waiting for backend artifacts"}
                </h2>
              </div>
              <StatusPill connected={Boolean(summary && simulations)} />
            </div>
            <div className="mt-6 grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-white/10 bg-white/8 p-4">
                <p className="text-sm text-[#a8c5b3]">Scenarios</p>
                <p className="mt-2 text-4xl font-black text-[#d8f36a]">
                  {scenarios.length || "--"}
                </p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/8 p-4">
                <p className="text-sm text-[#a8c5b3]">Rows</p>
                <p className="mt-2 text-4xl font-black text-[#d8f36a]">
                  {simulations?.count ?? "--"}
                </p>
              </div>
            </div>
            <p className="mt-5 rounded-2xl bg-white/8 p-4 text-sm leading-6 text-[#d9eadf]">
              Source: {API_BASE_URL}/causal/counterfactual-summary
            </p>
          </aside>
        </header>

        {!summary || !simulations ? (
          <section className="mt-10 rounded-[2rem] border border-[#d9896a]/40 bg-white/80 p-6">
            <h2 className="text-2xl font-black text-[#173f2a]">
              Start the backend and generate counterfactual artifacts.
            </h2>
            <p className="mt-3 max-w-3xl leading-7 text-[#486254]">
              Run the FastAPI server, then make sure
              `run_counterfactual_simulation.py` has produced the causal
              artifacts. Refresh this page to see live baseline versus
              simulated risk shifts.
            </p>
          </section>
        ) : (
          <>
            <section className="mt-10 grid gap-5 lg:grid-cols-2">
              <article className="rounded-[2rem] border border-[#dce7df] bg-white/82 p-6 shadow-sm">
                <p className="text-sm font-black uppercase tracking-[0.2em] text-[#68806f]">
                  Scenario Impact Chart
                </p>
                <h2 className="mt-3 text-3xl font-black tracking-[-0.04em]">
                  {featuredScenario
                    ? labelize(featuredScenario[0])
                    : "Counterfactual deltas"}
                </h2>
                <div className="mt-5">
                  <DeltaBarChart data={featuredScenarioChartData} />
                </div>
              </article>

              <article className="rounded-[2rem] border border-[#dce7df] bg-white/82 p-6 shadow-sm">
                <p className="text-sm font-black uppercase tracking-[0.2em] text-[#68806f]">
                  Baseline vs Simulated
                </p>
                <h2 className="mt-3 text-3xl font-black tracking-[-0.04em]">
                  Patient-level risk shift
                </h2>
                <div className="mt-5">
                  <BaselineSimulationChart data={baselineSimulationData} />
                </div>
              </article>
            </section>

            <section className="mt-6 grid gap-5 lg:grid-cols-3">
              {scenarios.map(([scenario, metrics]) => {
                const deltas = topScenarioDeltas(metrics);
                const maxDelta = Math.max(
                  ...deltas.map(([, metric]) => Math.abs(metric.mean_delta)),
                  0.000001,
                );

                return (
                  <article
                    key={scenario}
                    className="rounded-[1.75rem] border border-[#dce7df] bg-white/82 p-6 shadow-sm"
                  >
                    <p className="text-sm font-black uppercase tracking-[0.2em] text-[#68806f]">
                      Scenario
                    </p>
                    <h2 className="mt-3 text-2xl font-black text-[#173f2a]">
                      {labelize(scenario)}
                    </h2>
                    <p className="mt-3 text-sm leading-6 text-[#486254]">
                      {scenarioCopy(scenario)}
                    </p>

                    <div className="mt-6 grid gap-3">
                      {deltas.map(([disease, metric]) => {
                        const width =
                          (Math.abs(metric.mean_delta) / maxDelta) * 100;

                        return (
                          <div key={disease} className="rounded-2xl bg-[#f8fbf8] p-4">
                            <div className="flex items-center justify-between gap-3">
                              <p className="font-bold text-[#173f2a]">
                                {labelize(disease)}
                              </p>
                              <p
                                className={`font-black ${
                                  metric.mean_delta <= 0
                                    ? "text-[#31533d]"
                                    : "text-[#b95031]"
                                }`}
                              >
                                {metric.mean_delta > 0 ? "+" : ""}
                                {(metric.mean_delta * 100).toFixed(2)}%
                              </p>
                            </div>
                            <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#dce7df]">
                              <div
                                className={`h-full rounded-full ${
                                  metric.mean_delta <= 0
                                    ? "bg-[#d8f36a]"
                                    : "bg-[#d9896a]"
                                }`}
                                style={{ width: `${Math.max(width, 8)}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </article>
                );
              })}
            </section>

            <section className="mt-6 rounded-[2rem] border border-[#dce7df] bg-white/82 p-6 shadow-sm">
              <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
                <div>
                  <p className="text-sm font-black uppercase tracking-[0.2em] text-[#68806f]">
                    Patient-Level Simulation Trace
                  </p>
                  <h2 className="mt-3 text-3xl font-black tracking-[-0.04em]">
                    Baseline vs simulated risk deltas from live CSV artifacts
                  </h2>
                </div>
                <StatusPill connected />
              </div>

              <div className="mt-6 grid gap-4 lg:grid-cols-3">
                {patientRows.map((row) => (
                  <article
                    key={`${row.patient_id}-${row.scenario}`}
                    className="rounded-[1.4rem] bg-[#f8fbf8] p-5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-xs font-black uppercase tracking-[0.18em] text-[#68806f]">
                          {row.site_id}
                        </p>
                        <h3 className="mt-2 font-black text-[#173f2a]">
                          {row.patient_id}
                        </h3>
                      </div>
                      <span className="rounded-full bg-[#e2f0df] px-3 py-1 text-xs font-black text-[#173f2a]">
                        {labelize(String(row.scenario))}
                      </span>
                    </div>

                    <div className="mt-5 grid gap-3">
                      {topPatientDeltas(row).map((item) => (
                        <div
                          key={item.disease}
                          className="flex items-center justify-between rounded-2xl bg-white p-3"
                        >
                          <span className="text-sm font-bold text-[#294335]">
                            {item.disease}
                          </span>
                          <span
                            className={`text-sm font-black ${
                              item.delta <= 0
                                ? "text-[#31533d]"
                                : "text-[#b95031]"
                            }`}
                          >
                            {item.delta > 0 ? "+" : ""}
                            {(item.delta * 100).toFixed(2)}%
                          </span>
                        </div>
                      ))}
                    </div>
                  </article>
                ))}
              </div>
            </section>
          </>
        )}
      </section>
    </main>
  );
}
