import { AppNav } from "@/components/AppNav";
import { MetricBarChart } from "@/components/Charts";
import { EmptyWorkspaceState } from "@/components/EmptyWorkspaceState";
import { SectionHeader } from "@/components/SectionHeader";
import { StatusPill } from "@/components/StatusPill";
import { WorkflowGuide } from "@/components/WorkflowGuide";
import { API_BASE_URL, tryFetchApi } from "@/lib/api";

type TopFeature = {
  feature: string;
  importance: number;
};

type TargetCard = {
  disease: string;
  auc: number | null;
  positive_rate: number;
  quality_band: string;
  top_features: TopFeature[];
  interpretation: string;
};

type ModelCard = {
  name: string;
  model_type: string;
  data_type: string;
  patient_count: number;
  feature_count: number;
  target_count: number;
  mean_auc: number | null;
  min_auc: number | null;
  max_auc: number | null;
  intended_use: string;
  not_intended_for: string[];
  evaluation_notes: string[];
  targets: TargetCard[];
};

function labelize(value: string) {
  return value
    .replaceAll("_", " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function bandStyle(band: string) {
  if (band === "promising" || band === "strong") {
    return "bg-[#dde7f2] text-[#24364f]";
  }

  if (band === "experimental") {
    return "bg-[#ebe4d7] text-[#6e5a35]";
  }

  return "bg-[#f3dddd] text-[#7b3a3a]";
}

export default async function ModelCardPage() {
  const modelCard = await tryFetchApi<ModelCard>("/evaluation/model-card");

  const aucChartData =
    modelCard?.targets.map((target) => ({
      name: labelize(target.disease).split(" ").slice(0, 2).join(" "),
      value: target.auc ?? 0,
    })) ?? [];
  const featuredTarget = modelCard?.targets
    .filter((target) => target.auc !== null)
    .sort((a, b) => (b.auc ?? 0) - (a.auc ?? 0))[0];
  const featureChartData =
    featuredTarget?.top_features.slice(0, 6).map((feature) => ({
      name: labelize(feature.feature).split(" ").slice(0, 2).join(" "),
      value: feature.importance,
    })) ?? [];

  return (
    <main className="min-h-screen bg-[#edf2f7] px-6 py-8 text-[#162235] md:px-10">
      <section className="mx-auto max-w-7xl">
        <AppNav badge={modelCard ? "Evaluation" : "Evaluation"} />

        <header className="mt-12 grid gap-8 lg:grid-cols-[1fr_0.72fr]">
          <SectionHeader
            eyebrow="Model Evaluation"
            title="How well the disease-risk engine performs, and where its boundaries are."
            description="This section functions like the evaluation and limitations portion of the project. It shows how strong the model signal is across disease targets, which features matter most, and why the outputs should remain in a research context."
          />

          <aside className="rounded-[2rem] border border-[#d6dee8] bg-[#24364f] p-6 text-white shadow-2xl shadow-[#24364f]/15">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-[#c8d5e6]">
                  Evaluation snapshot
                </p>
                <h2 className="mt-3 text-3xl font-black tracking-[-0.04em]">
                  {modelCard?.mean_auc?.toFixed(3) ?? "--"} mean AUC
                </h2>
              </div>
              <StatusPill connected={Boolean(modelCard)} />
            </div>
            <div className="mt-6 grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-white/10 bg-white/8 p-4">
                <p className="text-sm text-[#c8d5e6]">Patients</p>
                <p className="mt-2 text-4xl font-black text-[#dbe7f5]">
                  {modelCard?.patient_count ?? "--"}
                </p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/8 p-4">
                <p className="text-sm text-[#c8d5e6]">Features</p>
                <p className="mt-2 text-4xl font-black text-[#dbe7f5]">
                  {modelCard?.feature_count ?? "--"}
                </p>
              </div>
            </div>
            <p className="mt-5 rounded-2xl bg-white/8 p-4 text-sm leading-6 text-[#dbe7f5]">
              Source: {API_BASE_URL}/evaluation/model-card
            </p>
          </aside>
        </header>

        {!modelCard ? (
          <div className="mt-10 grid gap-6">
            <EmptyWorkspaceState
              title="This page reads like the evaluation section of a paper or capstone report."
              description="When the backend artifacts are present, it summarizes target-wise performance, the strongest features, and the limits on how the disease-risk engine should be interpreted."
              bullets={[
                "AUC by disease target",
                "Feature importance for the strongest targets",
                "Intended use, safety boundaries, and evaluation notes",
              ]}
              primaryHref="/"
              primaryLabel="Back to summary"
              secondaryHref="/dashboard"
              secondaryLabel="Open study design"
            />

            <WorkflowGuide
              title="How to read the evaluation"
              steps={[
                {
                  label: "Metric",
                  title: "Overall signal quality",
                  description: "Start with AUC by disease target to understand where the model is strongest and weakest.",
                },
                {
                  label: "Feature",
                  title: "What the model is using",
                  description: "The feature chart shows which inputs contribute most strongly to the leading targets.",
                },
                {
                  label: "Boundary",
                  title: "What the model is not for",
                  description: "Safety boundaries and notes matter as much as the raw metric values.",
                },
                {
                  label: "Context",
                  title: "Return to the patient story",
                  description: "Move back to the summary or case study pages to see how these evaluation results support the broader project narrative.",
                  href: "/",
                },
              ]}
            />
          </div>
        ) : (
          <>
            <section className="mt-10 grid gap-6 lg:grid-cols-2">
              <article className="rounded-[2rem] border border-[#d6dee8] bg-white/90 p-6 shadow-sm">
                <p className="text-sm font-black uppercase tracking-[0.2em] text-[#64748b]">
                  Evaluation result
                </p>
                <h2 className="mt-3 text-3xl font-black tracking-[-0.04em] text-[#162235]">
                  AUC by disease target
                </h2>
                <p className="mt-3 text-sm leading-7 text-[#475569]">
                  This chart summarizes which disease targets show the strongest
                  signal in the current synthetic holdout setting.
                </p>
                <div className="mt-5">
                  <MetricBarChart data={aucChartData} valueLabel="Holdout AUC" />
                </div>
              </article>

              <article className="rounded-[2rem] border border-[#d6dee8] bg-white/90 p-6 shadow-sm">
                <p className="text-sm font-black uppercase tracking-[0.2em] text-[#64748b]">
                  Model interpretation
                </p>
                <h2 className="mt-3 text-3xl font-black tracking-[-0.04em] text-[#162235]">
                  Top features for {featuredTarget ? labelize(featuredTarget.disease) : "the leading target"}
                </h2>
                <p className="mt-3 text-sm leading-7 text-[#475569]">
                  Feature importance gives a compact sense of which parts of the
                  patient twin representation matter most to the model.
                </p>
                <div className="mt-5">
                  <MetricBarChart data={featureChartData} valueLabel="Importance" />
                </div>
              </article>
            </section>

            <section className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              {modelCard.targets.map((target) => (
                <article
                  key={target.disease}
                  className="rounded-[1.5rem] border border-[#d6dee8] bg-white/90 p-5 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="font-black text-[#162235]">
                      {labelize(target.disease)}
                    </h3>
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-black uppercase tracking-[0.12em] ${bandStyle(
                        target.quality_band,
                      )}`}
                    >
                      {target.quality_band.replaceAll("_", " ")}
                    </span>
                  </div>
                  <p className="mt-4 text-4xl font-black text-[#162235]">
                    {target.auc?.toFixed(3) ?? "n/a"}
                  </p>
                  <p className="mt-1 text-sm font-bold text-[#64748b]">
                    Holdout AUC
                  </p>
                  <p className="mt-3 text-sm leading-6 text-[#475569]">
                    Positive rate: {Math.round(target.positive_rate * 100)}%
                  </p>
                </article>
              ))}
            </section>

            <section className="mt-6 grid gap-6 lg:grid-cols-2">
              <article className="rounded-[2rem] border border-[#d6dee8] bg-white/90 p-6 shadow-sm">
                <p className="text-sm font-black uppercase tracking-[0.2em] text-[#64748b]">
                  Intended use
                </p>
                <p className="mt-4 text-lg leading-8 text-[#475569]">
                  {modelCard.intended_use}
                </p>
              </article>

              <article className="rounded-[2rem] border border-[#d6dee8] bg-white/90 p-6 shadow-sm">
                <p className="text-sm font-black uppercase tracking-[0.2em] text-[#64748b]">
                  Safety boundaries
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {modelCard.not_intended_for.map((item) => (
                    <span
                      key={item}
                      className="rounded-full bg-[#f3dddd] px-3 py-1 text-sm font-black text-[#7b3a3a]"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </article>
            </section>

            <section className="mt-6 rounded-[2rem] border border-[#d6dee8] bg-white/90 p-6 shadow-sm">
              <p className="text-sm font-black uppercase tracking-[0.2em] text-[#64748b]">
                Evaluation notes
              </p>
              <div className="mt-4 grid gap-3 md:grid-cols-2">
                {modelCard.evaluation_notes.map((note) => (
                  <p
                    key={note}
                    className="rounded-2xl bg-[#f8fafc] p-4 text-sm font-bold leading-6 text-[#475569]"
                  >
                    {note}
                  </p>
                ))}
              </div>
            </section>
          </>
        )}
      </section>
    </main>
  );
}
