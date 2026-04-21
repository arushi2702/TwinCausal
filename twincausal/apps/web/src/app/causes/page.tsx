import { AppNav } from "@/components/AppNav";
import { DeltaBarChart, MetricBarChart } from "@/components/Charts";
import { EmptyWorkspaceState } from "@/components/EmptyWorkspaceState";
import { SectionHeader } from "@/components/SectionHeader";
import { WorkflowGuide } from "@/components/WorkflowGuide";
import { API_BASE_URL, tryFetchApi } from "@/lib/api";

type LifestyleContributor = {
  factor: string;
  effect_score: number;
  uncertainty: number;
};

type CausalSummary = {
  method: string;
  targets: Record<
    string,
    {
      top_lifestyle_contributors: LifestyleContributor[];
    }
  >;
};

type CausalModelCard = {
  name: string;
  method: string;
  dag: {
    nodes: { id: string; label: string }[];
    edges: [string, string][];
  };
  lifestyle_exposures: string[];
  confounders: string[];
  targets: string[];
  identification_strategy: string[];
  assumptions: string[];
  sensitivity_notes: string[];
  adjusted_vs_unadjusted: {
    target: string;
    exposure: string;
    unadjusted_proxy: number;
    adjusted_score: number;
    absolute_shift: number;
  }[];
  disclaimer: string;
};

function labelize(value: string) {
  return value
    .replaceAll("_", " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export default async function CausesPage() {
  const [summary, modelCard] = await Promise.all([
    tryFetchApi<CausalSummary>("/causal/summary"),
    tryFetchApi<CausalModelCard>("/causal/model-card"),
  ]);
  const targets = Object.entries(summary?.targets ?? {}).slice(0, 5);
  const featuredTarget = targets[0];
  const featuredChartData =
    featuredTarget?.[1].top_lifestyle_contributors.slice(0, 6).map((factor) => ({
      name: labelize(factor.factor).split(" ").slice(0, 2).join(" "),
      delta: factor.effect_score,
    })) ?? [];
  const adjustedComparisonData =
    modelCard?.adjusted_vs_unadjusted.slice(0, 6).map((item) => ({
      name: labelize(item.exposure).split(" ").slice(0, 2).join(" "),
      value: item.absolute_shift,
    })) ?? [];

  return (
    <main className="min-h-screen bg-[#edf2f7] px-6 py-8 text-[#162235] md:px-10">
      <section className="mx-auto max-w-7xl">
        <AppNav badge={summary && modelCard ? "Cohort findings" : "Findings"} />

        <header className="mt-12 grid gap-8 lg:grid-cols-[1fr_0.75fr]">
          <SectionHeader
            eyebrow="Cohort Findings"
            title="What the synthetic cohort suggests about lifestyle patterns and disease risk."
            description="This page summarizes the main research findings from the current synthetic cohort. The focus is not on clinical claims, but on whether the system can recover interpretable relationships between lifestyle exposures and raised disease-risk signals."
          />

          <aside className="rounded-[2rem] border border-[#d6dee8] bg-[#24364f] p-6 text-white shadow-2xl shadow-[#24364f]/15">
            <p className="text-sm font-semibold text-[#c8d5e6]">
              Interpretation frame
            </p>
            <h2 className="mt-3 text-3xl font-black tracking-[-0.03em]">
              {modelCard?.method.replaceAll("_", " ") ??
                summary?.method.replaceAll("_", " ") ??
                "Adjusted association analysis"}
            </h2>
            <p className="mt-5 text-sm leading-7 text-[#dbe7f5]">
              These findings describe adjusted relationships in a synthetic cohort.
              They are useful for interpretation and hypothesis generation, not for
              direct clinical inference.
            </p>
            <p className="mt-5 rounded-2xl bg-white/8 p-4 text-sm leading-6 text-[#dbe7f5]">
              Sources: {API_BASE_URL}/causal/summary and /causal/model-card
            </p>
          </aside>
        </header>

        {!summary || !modelCard ? (
          <div className="mt-10 grid gap-6">
            <EmptyWorkspaceState
              title="This section is written like the findings portion of a research project."
              description="When backend artifacts are available, the page explains which lifestyle variables appear most relevant, how adjustment changes the apparent signal, and what assumptions limit interpretation."
              bullets={[
                "The leading lifestyle contributors for each disease-risk target",
                "The difference between unadjusted and adjusted signals",
                "The assumptions and sensitivity notes that bound interpretation",
              ]}
              primaryHref="/"
              primaryLabel="Back to summary"
              secondaryHref="/dashboard"
              secondaryLabel="Open study design"
            />

            <WorkflowGuide
              title="How to read the findings"
              steps={[
                {
                  label: "Result 1",
                  title: "Which signals are strongest",
                  description: "Look at the contributor chart to see which exposures rise to the top for a given target.",
                },
                {
                  label: "Result 2",
                  title: "How adjustment changes the story",
                  description: "The adjustment comparison shows how much the raw signal shifts after controlling for confounders.",
                },
                {
                  label: "Result 3",
                  title: "What remains uncertain",
                  description: "Assumptions and sensitivity notes explain why the findings should be treated as structured evidence rather than ground truth.",
                },
                {
                  label: "Link back",
                  title: "Connect findings to one patient",
                  description: "Return to the patient story page to see how a cohort-level finding becomes part of one concrete case.",
                  href: "/",
                },
              ]}
            />
          </div>
        ) : (
          <>
            <section className="mt-10 grid gap-5 lg:grid-cols-[1fr_0.9fr]">
              <article className="rounded-[2rem] border border-[#d6dee8] bg-white/90 p-6 shadow-sm">
                <p className="text-sm font-black uppercase tracking-[0.2em] text-[#64748b]">
                  Finding 1
                </p>
                <h2 className="mt-3 text-3xl font-black tracking-[-0.04em] text-[#162235]">
                  The leading lifestyle signal for {featuredTarget ? labelize(featuredTarget[0]) : "the cohort"}
                </h2>
                <p className="mt-3 text-sm leading-7 text-[#475569]">
                  The chart below summarizes which lifestyle variables appear most
                  associated with the featured risk target after adjustment.
                </p>
                <div className="mt-5">
                  <DeltaBarChart data={featuredChartData} />
                </div>
              </article>

              <article className="rounded-[2rem] border border-[#d6dee8] bg-white/90 p-6 shadow-sm">
                <p className="text-sm font-black uppercase tracking-[0.2em] text-[#64748b]">
                  Finding 2
                </p>
                <h2 className="mt-3 text-3xl font-black tracking-[-0.04em] text-[#162235]">
                  Adjustment materially changes the apparent signal
                </h2>
                <p className="mt-3 text-sm leading-7 text-[#475569]">
                  The absolute shift chart shows how much interpretation changes once
                  the analysis controls for major confounders.
                </p>
                <div className="mt-5">
                  <MetricBarChart
                    data={adjustedComparisonData}
                    valueLabel="Absolute shift"
                  />
                </div>
              </article>
            </section>

            <section className="mt-6 grid gap-5 lg:grid-cols-[1fr_0.9fr]">
              <article className="rounded-[2rem] border border-[#d6dee8] bg-white/90 p-6 shadow-sm">
                <p className="text-sm font-black uppercase tracking-[0.2em] text-[#64748b]">
                  Analytical setup
                </p>
                <h2 className="mt-3 text-3xl font-black tracking-[-0.04em] text-[#162235]">
                  What was adjusted before interpreting the findings
                </h2>
                <div className="mt-5">
                  <p className="text-sm font-black uppercase tracking-[0.18em] text-[#64748b]">
                    Confounders
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {modelCard.confounders.map((item) => (
                      <span
                        key={item}
                        className="rounded-full bg-[#dde7f2] px-3 py-1 text-sm font-black text-[#24364f]"
                      >
                        {labelize(item)}
                      </span>
                    ))}
                  </div>
                  <p className="mt-5 text-sm font-black uppercase tracking-[0.18em] text-[#64748b]">
                    Lifestyle exposures
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {modelCard.lifestyle_exposures.map((item) => (
                      <span
                        key={item}
                        className="rounded-full bg-[#f8fafc] px-3 py-1 text-sm font-black text-[#475569]"
                      >
                        {labelize(item)}
                      </span>
                    ))}
                  </div>
                </div>
              </article>

              <article className="rounded-[2rem] border border-[#d6dee8] bg-white/90 p-6 shadow-sm">
                <p className="text-sm font-black uppercase tracking-[0.2em] text-[#64748b]">
                  Interpretive caveat
                </p>
                <h2 className="mt-3 text-3xl font-black tracking-[-0.04em] text-[#162235]">
                  Why these findings should be read carefully
                </h2>
                <div className="mt-5 grid gap-3">
                  {modelCard.assumptions.slice(0, 2).map((item) => (
                    <p
                      key={item}
                      className="rounded-2xl bg-[#f8fafc] p-4 text-sm font-bold leading-6 text-[#475569]"
                    >
                      {item}
                    </p>
                  ))}
                  {modelCard.sensitivity_notes.slice(0, 2).map((item) => (
                    <p
                      key={item}
                      className="rounded-2xl bg-[#f3dddd] p-4 text-sm font-bold leading-6 text-[#7b3a3a]"
                    >
                      {item}
                    </p>
                  ))}
                </div>
              </article>
            </section>

            <section className="mt-6 grid gap-5">
              {targets.map(([disease, target]) => {
                const factors = target.top_lifestyle_contributors.slice(0, 4);
                const maxScore = Math.max(
                  ...factors.map((factor) => Math.abs(factor.effect_score)),
                  0.000001,
                );

                return (
                  <article
                    key={disease}
                    className="rounded-[1.75rem] border border-[#d6dee8] bg-white/90 p-6 shadow-sm"
                  >
                    <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
                      <div>
                        <p className="text-sm font-black uppercase tracking-[0.18em] text-[#64748b]">
                          Disease target
                        </p>
                        <h2 className="mt-2 text-2xl font-black text-[#162235]">
                          {labelize(disease)}
                        </h2>
                      </div>
                      <span className="rounded-full bg-[#dde7f2] px-4 py-2 text-sm font-bold text-[#24364f]">
                        Top cohort contributors
                      </span>
                    </div>

                    <div className="mt-6 grid gap-3">
                      {factors.map((factor) => {
                        const width = (Math.abs(factor.effect_score) / maxScore) * 100;

                        return (
                          <div
                            key={factor.factor}
                            className="rounded-2xl bg-[#f8fafc] p-4"
                          >
                            <div className="flex items-center justify-between gap-4">
                              <div>
                                <p className="font-bold text-[#162235]">
                                  {labelize(factor.factor)}
                                </p>
                                <p className="mt-1 text-sm text-[#64748b]">
                                  Uncertainty: {factor.uncertainty.toFixed(6)}
                                </p>
                              </div>
                              <p className="text-xl font-black text-[#162235]">
                                {factor.effect_score > 0 ? "+" : ""}
                                {factor.effect_score.toFixed(6)}
                              </p>
                            </div>
                            <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#d6dee8]">
                              <div
                                className={`h-full rounded-full ${
                                  factor.effect_score > 0
                                    ? "bg-[#b85c5c]"
                                    : "bg-[#6f8aa8]"
                                }`}
                                style={{ width: `${width}%` }}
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
          </>
        )}
      </section>
    </main>
  );
}
