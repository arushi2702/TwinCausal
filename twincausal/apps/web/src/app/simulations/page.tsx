import { AppNav } from "@/components/AppNav";
import { BaselineSimulationChart, DeltaBarChart } from "@/components/Charts";
import { EmptyWorkspaceState } from "@/components/EmptyWorkspaceState";
import { SectionHeader } from "@/components/SectionHeader";
import { StatusPill } from "@/components/StatusPill";
import { WorkflowGuide } from "@/components/WorkflowGuide";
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
    <main className="min-h-screen bg-[#edf2f7] px-6 py-8 text-[#162235] md:px-10">
      <section className="mx-auto max-w-7xl">
        <AppNav badge="Planning results" />

        <header className="mt-12 grid gap-8 lg:grid-cols-[1fr_0.72fr]">
          <SectionHeader
            eyebrow="Planning Results"
            title="What the synthetic intervention scenarios suggest about possible risk movement."
            description="This section translates the risk and lifestyle findings into prospective scenarios. The aim is not to prescribe care, but to show whether the system can turn a raised current-risk profile into an interpretable planning comparison."
          />

          <aside className="rounded-[2rem] border border-[#d6dee8] bg-[#24364f] p-6 text-white shadow-2xl shadow-[#24364f]/15">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-[#c8d5e6]">
                  Planning engine
                </p>
                <h2 className="mt-3 text-3xl font-black tracking-[-0.04em]">
                  {summary?.method.replaceAll("_", " ") ??
                    "Projected scenario analysis"}
                </h2>
              </div>
              <StatusPill connected={Boolean(summary && simulations)} />
            </div>
            <div className="mt-6 grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-white/10 bg-white/8 p-4">
                <p className="text-sm text-[#c8d5e6]">Scenarios</p>
                <p className="mt-2 text-4xl font-black text-[#dbe7f5]">
                  {scenarios.length || "--"}
                </p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/8 p-4">
                <p className="text-sm text-[#c8d5e6]">Rows</p>
                <p className="mt-2 text-4xl font-black text-[#dbe7f5]">
                  {simulations?.count ?? "--"}
                </p>
              </div>
            </div>
            <p className="mt-5 rounded-2xl bg-white/8 p-4 text-sm leading-6 text-[#dbe7f5]">
              Source: {API_BASE_URL}/causal/counterfactual-summary
            </p>
          </aside>
        </header>

        {!summary || !simulations ? (
          <div className="mt-10 grid gap-6">
            <EmptyWorkspaceState
              title="This section behaves like the planning or future-work portion of the project."
              description="When scenario artifacts are available, it compares baseline risk with projected change under healthier synthetic conditions and shows which scenarios appear most promising across the cohort."
              bullets={[
                "Scenario-level average changes across disease-risk targets",
                "Patient-level baseline versus projected comparisons",
                "A compact view of which lifestyle interventions appear most promising",
              ]}
              primaryHref="/"
              primaryLabel="Back to summary"
              secondaryHref="/risks"
              secondaryLabel="Open cohort explorer"
            />

            <WorkflowGuide
              title="How to read the planning section"
              steps={[
                {
                  label: "Scenario",
                  title: "Average projected effect",
                  description: "Start with which lifestyle scenarios appear to shift risk the most on average.",
                },
                {
                  label: "Patient",
                  title: "One concrete baseline-vs-projected view",
                  description: "Then inspect how a single patient’s risk profile changes under that scenario.",
                },
                {
                  label: "Interpretation",
                  title: "Planning, not prediction certainty",
                  description: "These scenario outputs are meant to support structured reasoning, not to promise future outcomes.",
                },
                {
                  label: "Link back",
                  title: "Connect to the patient story",
                  description: "Return to the summary or patient case page to keep the planning results grounded in one coherent example.",
                  href: "/",
                },
              ]}
            />
          </div>
        ) : (
          <>
            <section className="mt-10 grid gap-5 lg:grid-cols-2">
              <article className="rounded-[2rem] border border-[#d6dee8] bg-white/90 p-6 shadow-sm">
                <p className="text-sm font-black uppercase tracking-[0.2em] text-[#64748b]">
                  Result 1
                </p>
                <h2 className="mt-3 text-3xl font-black tracking-[-0.04em] text-[#162235]">
                  {featuredScenario ? labelize(featuredScenario[0]) : "Scenario comparison"}
                </h2>
                <p className="mt-3 text-sm leading-7 text-[#475569]">
                  This chart compares mean projected risk change for the most affected
                  targets under the featured intervention scenario.
                </p>
                <div className="mt-5">
                  <DeltaBarChart data={featuredScenarioChartData} />
                </div>
              </article>

              <article className="rounded-[2rem] border border-[#d6dee8] bg-white/90 p-6 shadow-sm">
                <p className="text-sm font-black uppercase tracking-[0.2em] text-[#64748b]">
                  Result 2
                </p>
                <h2 className="mt-3 text-3xl font-black tracking-[-0.04em] text-[#162235]">
                  Baseline versus projected risk for one representative profile
                </h2>
                <p className="mt-3 text-sm leading-7 text-[#475569]">
                  The patient-level chart below helps turn the scenario output into
                  something more concrete and easier to explain.
                </p>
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
                    className="rounded-[1.75rem] border border-[#d6dee8] bg-white/90 p-6 shadow-sm"
                  >
                    <p className="text-sm font-black uppercase tracking-[0.2em] text-[#64748b]">
                      Scenario
                    </p>
                    <h2 className="mt-3 text-2xl font-black text-[#162235]">
                      {labelize(scenario)}
                    </h2>
                    <p className="mt-3 text-sm leading-6 text-[#475569]">
                      {scenarioCopy(scenario)}
                    </p>

                    <div className="mt-6 grid gap-3">
                      {deltas.map(([disease, metric]) => {
                        const width = (Math.abs(metric.mean_delta) / maxDelta) * 100;

                        return (
                          <div key={disease} className="rounded-2xl bg-[#f8fafc] p-4">
                            <div className="flex items-center justify-between gap-3">
                              <p className="font-bold text-[#162235]">
                                {labelize(disease)}
                              </p>
                              <p
                                className={`font-black ${
                                  metric.mean_delta <= 0
                                    ? "text-[#4c6685]"
                                    : "text-[#b85c5c]"
                                }`}
                              >
                                {metric.mean_delta > 0 ? "+" : ""}
                                {(metric.mean_delta * 100).toFixed(2)}%
                              </p>
                            </div>
                            <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#d6dee8]">
                              <div
                                className={`h-full rounded-full ${
                                  metric.mean_delta <= 0
                                    ? "bg-[#6f8aa8]"
                                    : "bg-[#b85c5c]"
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

            <section className="mt-6 rounded-[2rem] border border-[#d6dee8] bg-white/90 p-6 shadow-sm">
              <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
                <div>
                  <p className="text-sm font-black uppercase tracking-[0.2em] text-[#64748b]">
                    Patient-level trace
                  </p>
                  <h2 className="mt-3 text-3xl font-black tracking-[-0.04em] text-[#162235]">
                    Generated examples of how scenarios change one patient’s risk profile
                  </h2>
                </div>
                <StatusPill connected />
              </div>

              <div className="mt-6 grid gap-4 lg:grid-cols-3">
                {patientRows.map((row) => (
                  <article
                    key={`${row.patient_id}-${row.scenario}`}
                    className="rounded-[1.4rem] bg-[#f8fafc] p-5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-xs font-black uppercase tracking-[0.18em] text-[#64748b]">
                          {row.site_id}
                        </p>
                        <h3 className="mt-2 font-black text-[#162235]">
                          {row.patient_id}
                        </h3>
                      </div>
                      <span className="rounded-full bg-[#dde7f2] px-3 py-1 text-xs font-black text-[#24364f]">
                        {labelize(String(row.scenario))}
                      </span>
                    </div>

                    <div className="mt-5 grid gap-3">
                      {topPatientDeltas(row).map((item) => (
                        <div
                          key={item.disease}
                          className="flex items-center justify-between rounded-2xl bg-white p-3"
                        >
                          <span className="text-sm font-bold text-[#334155]">
                            {item.disease}
                          </span>
                          <span
                            className={`text-sm font-black ${
                              item.delta <= 0
                                ? "text-[#4c6685]"
                                : "text-[#b85c5c]"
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
