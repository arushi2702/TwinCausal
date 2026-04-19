import { AppNav } from "@/components/AppNav";
import { DeltaBarChart, MetricBarChart } from "@/components/Charts";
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
    <main className="min-h-screen bg-[#eef4ef] px-6 py-8 text-[#10251b] md:px-10">
      <section className="mx-auto max-w-7xl">
        <AppNav badge={summary && modelCard ? "Causal Evidence" : "Offline"} />

        <header className="mt-12 grid gap-8 lg:grid-cols-[1fr_0.75fr]">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.24em] text-[#68806f]">
              Lifestyle Causal Inference
            </p>
            <h1 className="mt-4 max-w-4xl text-5xl font-black tracking-[-0.05em] md:text-6xl">
              Explore live lifestyle contributors behind predicted risks.
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-8 text-[#41594b]">
              This page reads the generated causal artifact from FastAPI and
              ranks lifestyle factors after adjusting for major confounders.
              These are research signals, not clinical causal claims.
            </p>
          </div>

          <div className="rounded-[2rem] bg-[#10251b] p-6 text-white shadow-2xl shadow-[#173f2a]/15">
            <p className="text-sm font-semibold text-[#a8c5b3]">
              Causal Engine
            </p>
            <h2 className="mt-3 text-3xl font-black tracking-[-0.03em]">
              {modelCard?.method.replaceAll("_", " ") ??
                summary?.method.replaceAll("_", " ") ??
                "Waiting for backend summary"}
            </h2>
            <p className="mt-5 rounded-2xl bg-white/8 p-4 text-sm leading-6 text-[#d9eadf]">
              Sources: {API_BASE_URL}/causal/summary and /causal/model-card
            </p>
          </div>
        </header>

        {!summary ? (
          <section className="mt-10 rounded-[2rem] border border-[#d9896a]/40 bg-white/80 p-6">
            <h2 className="text-2xl font-black text-[#173f2a]">
              Start the FastAPI backend to load live causal outputs.
            </h2>
            <p className="mt-3 text-[#486254]">
              Also make sure `run_causal_analysis.py` has generated
              `lifestyle_causal_summary.json`.
            </p>
          </section>
        ) : (
          <>
            <section className="mt-10 grid gap-5 lg:grid-cols-[1fr_0.9fr]">
              <article className="rounded-[2rem] border border-[#dce7df] bg-white/82 p-6 shadow-sm">
                <p className="text-sm font-black uppercase tracking-[0.2em] text-[#68806f]">
                  Causal DAG
                </p>
                <h2 className="mt-3 text-3xl font-black tracking-[-0.04em]">
                  Assumed pathway from lifestyle to risk
                </h2>
                <div className="mt-6 grid gap-3">
                  {modelCard?.dag.edges.map(([from, to]) => {
                    const fromNode = modelCard.dag.nodes.find((node) => node.id === from);
                    const toNode = modelCard.dag.nodes.find((node) => node.id === to);

                    return (
                      <div
                        key={`${from}-${to}`}
                        className="grid items-center gap-3 rounded-2xl bg-[#f8fbf8] p-4 md:grid-cols-[1fr_auto_1fr]"
                      >
                        <p className="font-black text-[#173f2a]">
                          {fromNode?.label ?? labelize(from)}
                        </p>
                        <span className="rounded-full bg-[#d8f36a] px-3 py-1 text-xs font-black text-[#10251b]">
                          influences
                        </span>
                        <p className="font-black text-[#173f2a]">
                          {toNode?.label ?? labelize(to)}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </article>

              <article className="rounded-[2rem] bg-[#10251b] p-6 text-white shadow-2xl shadow-[#173f2a]/15">
                <p className="text-sm font-semibold text-[#a8c5b3]">
                  Identification Strategy
                </p>
                <h2 className="mt-3 text-3xl font-black tracking-[-0.04em]">
                  Adjustment before interpretation
                </h2>
                <div className="mt-5 grid gap-3">
                  {modelCard?.identification_strategy.map((item, index) => (
                    <div
                      key={item}
                      className="flex gap-3 rounded-2xl border border-white/10 bg-white/8 p-4"
                    >
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#d8f36a] text-sm font-black text-[#10251b]">
                        {index + 1}
                      </span>
                      <p className="text-sm leading-6 text-[#d9eadf]">{item}</p>
                    </div>
                  ))}
                </div>
              </article>
            </section>

            <section className="mt-6 grid gap-5 lg:grid-cols-2">
              <article className="rounded-[2rem] border border-[#dce7df] bg-white/82 p-6 shadow-sm">
                <p className="text-sm font-black uppercase tracking-[0.2em] text-[#68806f]">
                  Adjusted vs Unadjusted
                </p>
                <h2 className="mt-3 text-3xl font-black tracking-[-0.04em]">
                  Confounding changes the signal
                </h2>
                <div className="mt-5">
                  <MetricBarChart
                    data={adjustedComparisonData}
                    valueLabel="Absolute shift"
                  />
                </div>
              </article>

              <article className="rounded-[2rem] border border-[#dce7df] bg-white/82 p-6 shadow-sm">
                <p className="text-sm font-black uppercase tracking-[0.2em] text-[#68806f]">
                  Confounders and Exposures
                </p>
                <h2 className="mt-3 text-3xl font-black tracking-[-0.04em]">
                  Variables used for adjustment
                </h2>
                <div className="mt-5">
                  <p className="text-sm font-black uppercase tracking-[0.18em] text-[#68806f]">
                    Confounders
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {modelCard?.confounders.map((item) => (
                      <span
                        key={item}
                        className="rounded-full bg-[#e2f0df] px-3 py-1 text-sm font-black text-[#173f2a]"
                      >
                        {labelize(item)}
                      </span>
                    ))}
                  </div>
                  <p className="mt-5 text-sm font-black uppercase tracking-[0.18em] text-[#68806f]">
                    Lifestyle exposures
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {modelCard?.lifestyle_exposures.map((item) => (
                      <span
                        key={item}
                        className="rounded-full bg-[#f8fbf8] px-3 py-1 text-sm font-black text-[#486254]"
                      >
                        {labelize(item)}
                      </span>
                    ))}
                  </div>
                </div>
              </article>
            </section>

            <section className="mt-10 rounded-[2rem] border border-[#dce7df] bg-white/82 p-6 shadow-sm">
              <p className="text-sm font-black uppercase tracking-[0.2em] text-[#68806f]">
                Contributor Chart
              </p>
              <h2 className="mt-3 text-3xl font-black tracking-[-0.04em]">
                {featuredTarget ? labelize(featuredTarget[0]) : "Top causal signals"}
              </h2>
              <div className="mt-5">
                <DeltaBarChart data={featuredChartData} />
              </div>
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
                  className="rounded-[1.75rem] border border-[#dce7df] bg-white/80 p-6 shadow-sm"
                >
                  <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
                    <h2 className="text-2xl font-black text-[#173f2a]">
                      {labelize(disease)}
                    </h2>
                    <span className="rounded-full bg-[#e2f0df] px-4 py-2 text-sm font-bold text-[#173f2a]">
                      Top live contributors
                    </span>
                  </div>

                  <div className="mt-6 grid gap-3">
                    {factors.map((factor) => {
                      const width =
                        (Math.abs(factor.effect_score) / maxScore) * 100;

                      return (
                        <div
                          key={factor.factor}
                          className="rounded-2xl bg-[#f8fbf8] p-4"
                        >
                          <div className="flex items-center justify-between gap-4">
                            <div>
                              <p className="font-bold text-[#173f2a]">
                                {labelize(factor.factor)}
                              </p>
                              <p className="mt-1 text-sm text-[#68806f]">
                                Uncertainty: {factor.uncertainty.toFixed(6)}
                              </p>
                            </div>
                            <p className="text-xl font-black text-[#173f2a]">
                              {factor.effect_score > 0 ? "+" : ""}
                              {factor.effect_score.toFixed(6)}
                            </p>
                          </div>
                          <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#dce7df]">
                            <div
                              className={`h-full rounded-full ${
                                factor.effect_score > 0
                                  ? "bg-[#d9896a]"
                                  : "bg-[#d8f36a]"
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

            <section className="mt-6 grid gap-5 lg:grid-cols-2">
              <article className="rounded-[2rem] border border-[#dce7df] bg-white/82 p-6 shadow-sm">
                <p className="text-sm font-black uppercase tracking-[0.2em] text-[#68806f]">
                  Assumptions
                </p>
                <div className="mt-4 grid gap-3">
                  {modelCard?.assumptions.map((item) => (
                    <p
                      key={item}
                      className="rounded-2xl bg-[#f8fbf8] p-4 text-sm font-bold leading-6 text-[#486254]"
                    >
                      {item}
                    </p>
                  ))}
                </div>
              </article>

              <article className="rounded-[2rem] border border-[#dce7df] bg-white/82 p-6 shadow-sm">
                <p className="text-sm font-black uppercase tracking-[0.2em] text-[#68806f]">
                  Sensitivity Notes
                </p>
                <div className="mt-4 grid gap-3">
                  {modelCard?.sensitivity_notes.map((item) => (
                    <p
                      key={item}
                      className="rounded-2xl bg-[#f5d7c8] p-4 text-sm font-bold leading-6 text-[#6d2f1f]"
                    >
                      {item}
                    </p>
                  ))}
                </div>
              </article>
            </section>
          </>
        )}
      </section>
    </main>
  );
}
