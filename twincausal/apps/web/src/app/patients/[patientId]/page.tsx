import Link from "next/link";

import { AppNav } from "@/components/AppNav";
import {
  BaselineSimulationChart,
  DeltaBarChart,
  HorizontalRiskBars,
} from "@/components/Charts";
import { SectionHeader } from "@/components/SectionHeader";
import { StatusPill } from "@/components/StatusPill";
import { API_BASE_URL, tryFetchApi } from "@/lib/api";
import {
  WorklistResponse,
  formatPercent,
  labelize as sharedLabelize,
  recommendedAction,
  scenarioLabel,
} from "@/lib/patient-flow";

type PatientRisk = {
  disease: string;
  risk: number;
};

type PatientRiskResponse = {
  patient_id: string;
  site_id: string;
  ranked_disease_risks: PatientRisk[];
};

type Contributor = {
  name: string;
  value: number;
};

type ContributorResponse = {
  patient_id: string;
  site_id: string;
  ranked_lifestyle_contributors: Contributor[];
};

type CounterfactualScenario = {
  patient_id: string;
  site_id: string;
  scenario: string;
  [column: string]: string | number;
};

type CounterfactualResponse = {
  patient_id: string;
  site_id: string;
  scenarios: CounterfactualScenario[];
};

type PatientPageProps = {
  params: Promise<{
    patientId: string;
  }>;
};

function labelize(value: string) {
  return sharedLabelize(value);
}

function contributorLabel(value: string) {
  const parts = value.split("_");
  const factorStart = Math.max(parts.length - 5, 0);
  return labelize(parts.slice(factorStart).join("_").replace("_contribution", ""));
}

function topScenarioDeltas(scenario: CounterfactualScenario) {
  return Object.entries(scenario)
    .filter(([column]) => column.endsWith("_delta"))
    .map(([column, value]) => ({
      name: labelize(column.replace("_delta", "")).split(" ").slice(0, 2).join(" "),
      delta: Number(value),
    }))
    .sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta))
    .slice(0, 5);
}

function baselineSimulationData(scenario: CounterfactualScenario | undefined) {
  if (!scenario) {
    return [];
  }

  return Object.entries(scenario)
    .filter(([column]) => column.endsWith("_baseline"))
    .slice(0, 6)
    .map(([column, baseline]) => {
      const disease = column.replace("_baseline", "");
      return {
        name: labelize(disease).split(" ").slice(0, 2).join(" "),
        baseline: Number(baseline),
        simulated: Number(scenario[`${disease}_simulated`]),
      };
    });
}

export default async function PatientPage({ params }: PatientPageProps) {
  const { patientId } = await params;
  const [risks, contributors, counterfactuals, worklist] = await Promise.all([
    tryFetchApi<PatientRiskResponse>(`/digital-twin/patient-risks/${patientId}`),
    tryFetchApi<ContributorResponse>(`/causal/patient-contributors/${patientId}`),
    tryFetchApi<CounterfactualResponse>(`/causal/counterfactuals/${patientId}`),
    tryFetchApi<WorklistResponse>("/digital-twin/worklist?limit=200"),
  ]);

  const connected = Boolean(risks && contributors && counterfactuals);
  const topRisks =
    risks?.ranked_disease_risks.slice(0, 5).map((risk) => ({
      name: labelize(risk.disease),
      value: risk.risk,
    })) ?? [];
  const topContributors =
    contributors?.ranked_lifestyle_contributors.slice(0, 6).map((item) => ({
      name: contributorLabel(item.name).split(" ").slice(0, 2).join(" "),
      delta: item.value,
    })) ?? [];
  const selectedScenario = counterfactuals?.scenarios[0];
  const selectedScenarioDeltas = selectedScenario
    ? topScenarioDeltas(selectedScenario)
    : [];
  const baselineData = baselineSimulationData(selectedScenario);
  const queueItem = worklist?.items.find((item) => item.patient_id === patientId);

  return (
    <main className="min-h-screen bg-[#edf2f7] px-6 py-8 text-[#162235] md:px-10">
      <section className="mx-auto max-w-7xl">
        <AppNav badge={connected ? "Patient case study" : "Patient case study"} />

        <header className="mt-12 grid gap-8 lg:grid-cols-[1fr_0.72fr]">
          <SectionHeader
            eyebrow="Patient Case Study"
            title={`Following ${patientId} from raised risk signal to projected intervention response.`}
            description="This page is the most concrete expression of the project idea. It turns one synthetic patient into an interpretable story: what risk surfaced, which lifestyle patterns seem relevant, and which healthier scenario appears most promising."
          />

          <aside className="rounded-[2rem] bg-[#24364f] p-6 text-white shadow-2xl shadow-[#24364f]/15">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-[#c8d5e6]">
                  Patient context
                </p>
                <h2 className="mt-3 text-3xl font-black tracking-[-0.04em]">
                  {risks?.site_id ?? contributors?.site_id ?? "--"}
                </h2>
              </div>
              <StatusPill connected={connected} />
            </div>
            <div className="mt-6 grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-white/10 bg-white/8 p-4">
                <p className="text-sm text-[#c8d5e6]">Risk Targets</p>
                <p className="mt-2 text-4xl font-black text-[#dbe7f5]">
                  {risks?.ranked_disease_risks.length ?? "--"}
                </p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/8 p-4">
                <p className="text-sm text-[#c8d5e6]">Scenarios</p>
                <p className="mt-2 text-4xl font-black text-[#dbe7f5]">
                  {counterfactuals?.scenarios.length ?? "--"}
                </p>
              </div>
            </div>
            <p className="mt-5 rounded-2xl bg-white/8 p-4 text-sm leading-6 text-[#dbe7f5]">
              Sources: {API_BASE_URL}/digital-twin, /causal, and
              /causal/counterfactuals
            </p>
          </aside>
        </header>

        {!connected ? (
          <section className="mt-10 rounded-[2rem] border border-[#d9896a]/40 bg-white/80 p-6">
            <h2 className="text-2xl font-black text-[#173f2a]">
              Start the backend and generate artifacts to load this patient.
            </h2>
            <p className="mt-3 max-w-3xl leading-7 text-[#486254]">
              This page expects disease-risk, lifestyle-contributor, and
              planning artifacts for the selected patient.
            </p>
          </section>
        ) : (
          <>
            <section className="mt-10 grid gap-6 xl:grid-cols-3">
              <article className="rounded-[2rem] border border-[#dce7df] bg-white/82 p-6 shadow-sm">
                <p className="text-sm font-black uppercase tracking-[0.2em] text-[#68806f]">
                  Why this patient surfaced
                </p>
                <h2 className="mt-3 text-3xl font-black tracking-[-0.04em]">
                  Review context
                </h2>
                <div className="mt-6 grid gap-3">
                  <div className="rounded-2xl bg-[#f8fbf8] p-4">
                    <p className="text-xs font-black uppercase tracking-[0.18em] text-[#68806f]">
                      Primary concern
                    </p>
                    <p className="mt-2 text-lg font-black text-[#173f2a]">
                      {topRisks[0]?.name ?? "No ranked risk"}
                    </p>
                    <p className="text-sm font-bold text-[#486254]">
                      {formatPercent(topRisks[0]?.value)} predicted risk
                    </p>
                  </div>
                  <div className="rounded-2xl bg-[#f8fbf8] p-4">
                    <p className="text-xs font-black uppercase tracking-[0.18em] text-[#68806f]">
                      Leading drivers
                    </p>
                    <p className="mt-2 text-sm font-black leading-6 text-[#173f2a]">
                      {queueItem?.top_contributors.length
                        ? queueItem.top_contributors
                            .slice(0, 3)
                            .map((entry) => labelize(entry.name))
                            .join(", ")
                        : "Awaiting contributor analysis"}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-[#f8fbf8] p-4">
                    <p className="text-xs font-black uppercase tracking-[0.18em] text-[#68806f]">
                      Recommended next step
                    </p>
                    <p className="mt-2 text-sm font-black leading-6 text-[#173f2a]">
                      {queueItem
                        ? recommendedAction(queueItem)
                        : "Compare risk ranking with lifestyle contributors and planning scenarios."}
                    </p>
                  </div>
                </div>
              </article>

              <article className="rounded-[2rem] border border-[#dce7df] bg-white/82 p-6 shadow-sm">
                <p className="text-sm font-black uppercase tracking-[0.2em] text-[#68806f]">
                  Risk ranking
                </p>
                <h2 className="mt-3 text-3xl font-black tracking-[-0.04em]">
                  Highest ranked conditions for this patient
                </h2>
                <div className="mt-6">
                  <HorizontalRiskBars data={topRisks} />
                </div>
              </article>

              <article className="rounded-[2rem] border border-[#dce7df] bg-white/82 p-6 shadow-sm">
                <p className="text-sm font-black uppercase tracking-[0.2em] text-[#68806f]">
                  Lifestyle contributors
                </p>
                <h2 className="mt-3 text-3xl font-black tracking-[-0.04em]">
                  Strongest adjusted signals
                </h2>
                <div className="mt-6">
                  <DeltaBarChart data={topContributors} />
                </div>
              </article>
            </section>

            <section className="mt-6 grid gap-6 lg:grid-cols-2">
              <article className="rounded-[2rem] border border-[#dce7df] bg-white/82 p-6 shadow-sm">
                <p className="text-sm font-black uppercase tracking-[0.2em] text-[#68806f]">
                  Planning scenario
                </p>
                <h2 className="mt-3 text-3xl font-black tracking-[-0.04em]">
                  {selectedScenario
                    ? scenarioLabel(String(selectedScenario.scenario))
                    : "No scenario"}
                </h2>
                <div className="mt-6">
                  <DeltaBarChart data={selectedScenarioDeltas} />
                </div>
              </article>

              <article className="rounded-[2rem] border border-[#dce7df] bg-white/82 p-6 shadow-sm">
                <p className="text-sm font-black uppercase tracking-[0.2em] text-[#68806f]">
                  Baseline vs projected
                </p>
                <h2 className="mt-3 text-3xl font-black tracking-[-0.04em]">
                  Risk movement after a lifestyle shift
                </h2>
                <div className="mt-6">
                  <BaselineSimulationChart data={baselineData} />
                </div>
              </article>
            </section>

            <section className="mt-6 rounded-[2rem] border border-[#dce7df] bg-white/82 p-6 shadow-sm">
              <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
                <div>
                  <p className="text-sm font-black uppercase tracking-[0.2em] text-[#68806f]">
                    Scenario library
                  </p>
                  <h2 className="mt-3 text-3xl font-black tracking-[-0.04em]">
                    All available planning scenarios for this patient
                  </h2>
                </div>
                <Link
                  href="/simulations"
                  className="rounded-full bg-[#173f2a] px-5 py-3 text-sm font-black text-white"
                >
                  Back to planning view
                </Link>
              </div>

              <div className="mt-6 grid gap-4 lg:grid-cols-3">
                {counterfactuals?.scenarios.map((scenario) => (
                  <article
                    key={String(scenario.scenario)}
                    className="rounded-[1.4rem] bg-[#f8fbf8] p-5"
                  >
                    <p className="text-xs font-black uppercase tracking-[0.18em] text-[#68806f]">
                      Scenario
                    </p>
                    <h3 className="mt-2 text-xl font-black text-[#173f2a]">
                      {labelize(String(scenario.scenario))}
                    </h3>
                    <div className="mt-5 grid gap-3">
                      {topScenarioDeltas(scenario).slice(0, 3).map((item) => (
                        <div
                          key={item.name}
                          className="flex items-center justify-between rounded-2xl bg-white p-3"
                        >
                          <span className="text-sm font-bold text-[#294335]">
                            {item.name}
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
