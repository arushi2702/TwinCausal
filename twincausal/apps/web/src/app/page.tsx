import Link from "next/link";

import { AppNav } from "@/components/AppNav";
import { DeltaBarChart, MetricBarChart } from "@/components/Charts";
import { EmptyWorkspaceState } from "@/components/EmptyWorkspaceState";
import { SectionHeader } from "@/components/SectionHeader";
import { WorkflowGuide } from "@/components/WorkflowGuide";
import { tryFetchApi } from "@/lib/api";
import {
  WorklistResponse,
  formatPercent,
  labelize,
  recommendedAction,
  scenarioLabel,
} from "@/lib/patient-flow";

type Health = {
  status: string;
};

type FederationSummary = {
  site_count: number;
  total_patients: number;
  disease_metrics: Record<string, { mean_auc: number | null }>;
};

type ContributorResponse = {
  ranked_lifestyle_contributors: { name: string; value: number }[];
};

type CounterfactualScenario = {
  scenario: string;
  [column: string]: string | number;
};

type CounterfactualResponse = {
  scenarios: CounterfactualScenario[];
};

function findingCards(
  worklist: WorklistResponse | null,
  federation: FederationSummary | null,
) {
  const highPriority = worklist?.items.filter((item) => item.priority_band === "high").length ?? 0;
  const topScenario = worklist?.items.find((item) => item.best_scenario);
  const bestMetric = Object.entries(federation?.disease_metrics ?? {})
    .filter(([, metric]) => typeof metric.mean_auc === "number")
    .sort((a, b) => (b[1].mean_auc ?? 0) - (a[1].mean_auc ?? 0))[0];

  return [
    {
      label: "What we built",
      value: `${federation?.site_count ?? "--"} federated sites`,
      detail:
        "A synthetic multi-site environment for disease-risk prediction, lifestyle analysis, and intervention planning.",
    },
    {
      label: "What we found",
      value: `${highPriority} elevated-risk profiles`,
      detail:
        "The queue surfaces a subset of patients whose current risk and planning opportunity make them useful review candidates.",
    },
    {
      label: "Strongest target",
      value: bestMetric ? labelize(bestMetric[0]) : "--",
      detail: bestMetric
        ? `${formatPercent(bestMetric[1].mean_auc, 1)} AUC-equivalent model signal in the current synthetic cohort.`
        : "Model quality summaries appear here when backend artifacts are available.",
    },
    {
      label: "Most actionable scenario",
      value: topScenario ? scenarioLabel(topScenario.best_scenario) : "--",
      detail: topScenario
        ? `The current queue suggests ${scenarioLabel(topScenario.best_scenario).toLowerCase()} as a promising planning path for ${labelize(topScenario.top_disease)}.`
        : "Planning scenarios appear here when intervention artifacts are available.",
    },
  ];
}

function topRiskChartData(worklist: WorklistResponse | null) {
  return (worklist?.items ?? []).slice(0, 6).map((item) => ({
    name: item.patient_id.replace("site-", "S").slice(0, 10),
    value: item.top_risk,
  }));
}

function patientStoryDeltas(scenario: CounterfactualScenario | undefined) {
  if (!scenario) {
    return [];
  }

  return Object.entries(scenario)
    .filter(([column]) => column.endsWith("_delta"))
    .map(([column, value]) => ({
      name: labelize(column.replace("_delta", "")).split(" ").slice(0, 2).join(" "),
      delta: Number(value),
    }))
    .sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta))
    .slice(0, 5);
}

export default async function HomePage() {
  const [health, worklist, federation] = await Promise.all([
    tryFetchApi<Health>("/health"),
    tryFetchApi<WorklistResponse>("/digital-twin/worklist?limit=12"),
    tryFetchApi<FederationSummary>("/federation/summary"),
  ]);

  const leadPatient = worklist?.items[0] ?? null;
  const [contributors, counterfactuals] = leadPatient
    ? await Promise.all([
        tryFetchApi<ContributorResponse>(
          `/causal/patient-contributors/${leadPatient.patient_id}`,
        ),
        tryFetchApi<CounterfactualResponse>(
          `/causal/counterfactuals/${leadPatient.patient_id}`,
        ),
      ])
    : [null, null];

  const leadScenario = counterfactuals?.scenarios[0];
  const leadContributors = contributors?.ranked_lifestyle_contributors.slice(0, 3) ?? [];
  const findings = findingCards(worklist, federation);
  const topRiskData = topRiskChartData(worklist);
  const storyDeltaData = patientStoryDeltas(leadScenario);

  return (
    <main className="min-h-screen bg-[#edf2f7] px-6 py-8 text-[#162235] md:px-10">
      <section className="mx-auto max-w-7xl">
        <AppNav badge={health ? "Research summary" : "Summary mode"} />

        <header className="mt-12 grid gap-8 lg:grid-cols-[1fr_0.78fr]">
          <SectionHeader
            eyebrow="TwinCausal Research Summary"
            title="Studying how federated longitudinal health data can support risk review, lifestyle interpretation, and intervention planning."
            description="TwinCausal is a synthetic healthcare research system. It explores whether distributed patient histories can be turned into usable digital twin profiles that help identify likely disease risk, interpret possible lifestyle contributors, and compare healthier future scenarios."
          />

          <aside className="rounded-[2rem] border border-[#d6dee8] bg-[#24364f] p-6 text-white shadow-2xl shadow-[#24364f]/15">
            <p className="text-sm font-semibold text-[#c8d5e6]">
              Research question
            </p>
            <h2 className="mt-3 text-3xl font-black tracking-[-0.04em]">
              Can we connect prediction, explanation, and planning without pooling raw patient data?
            </h2>
            <p className="mt-5 text-sm leading-7 text-[#dbe7f5]">
              The project focuses on three linked goals: preserve site boundaries,
              summarize patient trajectories into digital twins, and make the resulting
              outputs understandable enough to support structured review.
            </p>
          </aside>
        </header>

        <section className="mt-10 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {findings.map((card) => (
            <article
              key={card.label}
              className="rounded-[1.5rem] border border-[#d6dee8] bg-white/90 p-5 shadow-sm"
            >
              <p className="text-sm font-black uppercase tracking-[0.16em] text-[#64748b]">
                {card.label}
              </p>
              <p className="mt-3 text-3xl font-black text-[#162235]">
                {card.value}
              </p>
              <p className="mt-3 text-sm leading-6 text-[#475569]">
                {card.detail}
              </p>
            </article>
          ))}
        </section>

        {!worklist || !worklist.items.length ? (
          <div className="mt-10 grid gap-6">
            <EmptyWorkspaceState
              title="This site is designed to read like a research summary first."
              description="Even without backend artifacts, TwinCausal should tell a coherent story: what the project is trying to achieve, what the workflow looks like, and how one patient would move through the system from risk review to planning."
              bullets={[
                "A concise summary of the research aim and the system structure",
                "Interactive charts that show cohort-level and patient-level signals",
                "A patient case narrative that connects the concept to a relatable example",
              ]}
              primaryHref="/dashboard"
              primaryLabel="Open study design"
              secondaryHref="/federation"
              secondaryLabel="Open network view"
            />

            <WorkflowGuide
              title="How to read the project"
              description="The application is organized like a research narrative. Start with the summary, move to the study design, inspect cohort findings, then open a single patient to see how the abstract idea becomes a concrete review workflow."
              steps={[
                {
                  label: "Summary",
                  title: "What we are trying to achieve",
                  description: "The project summary explains the research question, the system design, and the intended outputs.",
                  href: "/",
                },
                {
                  label: "Design",
                  title: "How the study is structured",
                  description: "The study design page describes the network, cohort, and workflow layers.",
                  href: "/dashboard",
                },
                {
                  label: "Findings",
                  title: "What the synthetic cohort currently suggests",
                  description: "Population-level signals and adjusted relationships are summarized here.",
                  href: "/causes",
                },
                {
                  label: "Case study",
                  title: "Follow one patient end to end",
                  description: "Use the cohort explorer and patient profile to make the system concrete.",
                  href: "/risks",
                },
              ]}
            />
          </div>
        ) : (
          <>
            <section className="mt-10 grid gap-6 lg:grid-cols-[0.92fr_1.08fr]">
              <article className="rounded-[2rem] border border-[#d6dee8] bg-white/90 p-6 shadow-sm">
                <p className="text-sm font-black uppercase tracking-[0.2em] text-[#64748b]">
                  What the current cohort suggests
                </p>
                <h2 className="mt-3 text-3xl font-black tracking-[-0.04em] text-[#162235]">
                  Highest current risk profiles in the synthetic cohort
                </h2>
                <p className="mt-3 text-sm leading-7 text-[#475569]">
                  This chart shows the patients currently ranked highest by their
                  primary disease-risk signal. It helps ground the research in
                  a simple question: who stands out right now, and why?
                </p>
                <div className="mt-5">
                  <MetricBarChart data={topRiskData} valueLabel="Primary risk" />
                </div>
              </article>

              <article className="rounded-[2rem] border border-[#d6dee8] bg-white/90 p-6 shadow-sm">
                <p className="text-sm font-black uppercase tracking-[0.2em] text-[#64748b]">
                  One patient end to end
                </p>
                <h2 className="mt-3 text-3xl font-black tracking-[-0.04em] text-[#162235]">
                  {leadPatient?.patient_id ?? "Lead case study"}
                </h2>
                <p className="mt-2 text-sm font-bold uppercase tracking-[0.16em] text-[#64748b]">
                  {leadPatient?.site_id ?? "Synthetic site"}
                </p>

                <div className="mt-6 grid gap-3">
                  <div className="rounded-2xl bg-[#f8fafc] p-4">
                    <p className="text-xs font-black uppercase tracking-[0.18em] text-[#64748b]">
                      Step 1: Risk signal
                    </p>
                    <p className="mt-2 text-lg font-black text-[#162235]">
                      {leadPatient ? labelize(leadPatient.top_disease) : "Type 2 Diabetes"}
                    </p>
                    <p className="text-sm leading-6 text-[#475569]">
                      {leadPatient
                        ? `${formatPercent(leadPatient.top_risk)} predicted risk made this patient worth reviewing first.`
                        : "A raised metabolic risk signal would move this patient into the queue."}
                    </p>
                  </div>

                  <div className="rounded-2xl bg-[#f8fafc] p-4">
                    <p className="text-xs font-black uppercase tracking-[0.18em] text-[#64748b]">
                      Step 2: Potential drivers
                    </p>
                    <p className="mt-2 text-sm font-black leading-6 text-[#162235]">
                      {leadContributors.length
                        ? leadContributors.map((item) => labelize(item.name)).join(", ")
                        : "Sleep, activity, and stress would appear here once patient-level contributor artifacts are available."}
                    </p>
                  </div>

                  <div className="rounded-2xl bg-[#f8fafc] p-4">
                    <p className="text-xs font-black uppercase tracking-[0.18em] text-[#64748b]">
                      Step 3: Planning path
                    </p>
                    <p className="mt-2 text-sm font-black leading-6 text-[#162235]">
                      {leadPatient
                        ? recommendedAction(leadPatient)
                        : "The system would compare healthier scenarios and surface the one with the best projected change."}
                    </p>
                  </div>
                </div>

                <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                  <Link
                    href={leadPatient ? `/patients/${leadPatient.patient_id}` : "/risks"}
                    className="rounded-full bg-[#24364f] px-5 py-3 text-center text-sm font-black text-white"
                  >
                    Open patient story
                  </Link>
                  <Link
                    href="/causes"
                    className="rounded-full border border-[#d6dee8] bg-white px-5 py-3 text-center text-sm font-black text-[#24364f]"
                  >
                    View cohort findings
                  </Link>
                </div>
              </article>
            </section>

            <section className="mt-6 grid gap-6 lg:grid-cols-[1.08fr_0.92fr]">
              <article className="rounded-[2rem] border border-[#d6dee8] bg-white/90 p-6 shadow-sm">
                <p className="text-sm font-black uppercase tracking-[0.2em] text-[#64748b]">
                  Patient story visualization
                </p>
                <h2 className="mt-3 text-3xl font-black tracking-[-0.04em] text-[#162235]">
                  How the projected risk changes for the lead case
                </h2>
                <p className="mt-3 text-sm leading-7 text-[#475569]">
                  This view translates the abstract modeling stack into something
                  more relatable: one patient, one set of current risks, and one
                  healthier scenario with measurable projected change.
                </p>
                <div className="mt-5">
                  <DeltaBarChart data={storyDeltaData} />
                </div>
              </article>

              <article className="rounded-[2rem] border border-[#d6dee8] bg-white/90 p-6 shadow-sm">
                <p className="text-sm font-black uppercase tracking-[0.2em] text-[#64748b]">
                  Why this matters
                </p>
                <div className="mt-5 grid gap-3">
                  {[
                    "The project is not only predicting risk; it is trying to show how that risk might be interpreted and acted on.",
                    "The patient story makes the digital twin idea concrete by connecting the cohort-level model to a single review path.",
                    "The network, findings, planning, and evaluation pages provide supporting evidence for the same core narrative.",
                  ].map((item) => (
                    <div key={item} className="rounded-2xl bg-[#f8fafc] p-4">
                      <p className="text-sm font-bold leading-6 text-[#334155]">
                        {item}
                      </p>
                    </div>
                  ))}
                </div>
              </article>
            </section>

            <div className="mt-6">
              <WorkflowGuide
                title="How to navigate the rest of the application"
                description="The remaining pages expand the same narrative from different angles: study design, cohort findings, network behavior, intervention planning, and evaluation."
                steps={[
                  {
                    label: "Design",
                    title: "Study design",
                    description: "Clarifies how the synthetic cohort, network, and workflow fit together.",
                    href: "/dashboard",
                  },
                  {
                    label: "Findings",
                    title: "Cohort findings",
                    description: "Shows the adjusted lifestyle relationships that appear most relevant across the cohort.",
                    href: "/causes",
                  },
                  {
                    label: "Network",
                    title: "Federated context",
                    description: "Explains how learning is distributed across sites rather than centralized.",
                    href: "/federation",
                  },
                  {
                    label: "Evaluation",
                    title: "Model evidence",
                    description: "Summarizes model quality, feature importance, and operating boundaries.",
                    href: "/model-card",
                  },
                ]}
              />
            </div>
          </>
        )}
      </section>
    </main>
  );
}
