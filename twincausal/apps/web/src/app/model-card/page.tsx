import { AppNav } from "@/components/AppNav";
import { MetricBarChart } from "@/components/Charts";
import { SectionHeader } from "@/components/SectionHeader";
import { StatusPill } from "@/components/StatusPill";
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
    return "bg-[#d8f36a] text-[#10251b]";
  }

  if (band === "experimental") {
    return "bg-[#f4e0bd] text-[#684817]";
  }

  return "bg-[#f5d7c8] text-[#6d2f1f]";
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
    <main className="min-h-screen bg-[#eef4ef] px-6 py-8 text-[#10251b] md:px-10">
      <section className="mx-auto max-w-7xl">
        <AppNav badge={modelCard ? "Model Evidence" : "Offline"} />

        <header className="mt-12 grid gap-8 lg:grid-cols-[1fr_0.72fr]">
          <SectionHeader
            eyebrow="Model Evaluation"
            title="A transparent model card for the disease-risk engine."
            description="Use this page when an interviewer asks how the model is evaluated, what features matter, what the limitations are, and why the output should not be treated as clinical diagnosis."
          />

          <aside className="rounded-[2rem] bg-[#10251b] p-6 text-white shadow-2xl shadow-[#173f2a]/15">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-[#a8c5b3]">
                  Evaluation Artifact
                </p>
                <h2 className="mt-3 text-3xl font-black tracking-[-0.04em]">
                  {modelCard?.mean_auc?.toFixed(3) ?? "--"} mean AUC
                </h2>
              </div>
              <StatusPill connected={Boolean(modelCard)} />
            </div>
            <div className="mt-6 grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-white/10 bg-white/8 p-4">
                <p className="text-sm text-[#a8c5b3]">Patients</p>
                <p className="mt-2 text-4xl font-black text-[#d8f36a]">
                  {modelCard?.patient_count ?? "--"}
                </p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/8 p-4">
                <p className="text-sm text-[#a8c5b3]">Features</p>
                <p className="mt-2 text-4xl font-black text-[#d8f36a]">
                  {modelCard?.feature_count ?? "--"}
                </p>
              </div>
            </div>
            <p className="mt-5 rounded-2xl bg-white/8 p-4 text-sm leading-6 text-[#d9eadf]">
              Source: {API_BASE_URL}/evaluation/model-card
            </p>
          </aside>
        </header>

        {!modelCard ? (
          <section className="mt-10 rounded-[2rem] border border-[#d9896a]/40 bg-white/80 p-6">
            <h2 className="text-2xl font-black text-[#173f2a]">
              Generate the model card artifact to load evaluation evidence.
            </h2>
            <p className="mt-3 max-w-3xl leading-7 text-[#486254]">
              Run `generate_model_card.py`, start the FastAPI backend, then
              refresh this page.
            </p>
          </section>
        ) : (
          <>
            <section className="mt-10 grid gap-6 lg:grid-cols-2">
              <article className="rounded-[2rem] border border-[#dce7df] bg-white/82 p-6 shadow-sm">
                <p className="text-sm font-black uppercase tracking-[0.2em] text-[#68806f]">
                  Target Evaluation
                </p>
                <h2 className="mt-3 text-3xl font-black tracking-[-0.04em]">
                  AUC by disease target
                </h2>
                <div className="mt-5">
                  <MetricBarChart data={aucChartData} valueLabel="Holdout AUC" />
                </div>
              </article>

              <article className="rounded-[2rem] border border-[#dce7df] bg-white/82 p-6 shadow-sm">
                <p className="text-sm font-black uppercase tracking-[0.2em] text-[#68806f]">
                  Explainability
                </p>
                <h2 className="mt-3 text-3xl font-black tracking-[-0.04em]">
                  Top features for {featuredTarget ? labelize(featuredTarget.disease) : "best target"}
                </h2>
                <div className="mt-5">
                  <MetricBarChart data={featureChartData} valueLabel="Importance" />
                </div>
              </article>
            </section>

            <section className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              {modelCard.targets.map((target) => (
                <article
                  key={target.disease}
                  className="rounded-[1.5rem] border border-[#dce7df] bg-white/82 p-5 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="font-black text-[#173f2a]">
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
                  <p className="mt-4 text-4xl font-black text-[#173f2a]">
                    {target.auc?.toFixed(3) ?? "n/a"}
                  </p>
                  <p className="mt-1 text-sm font-bold text-[#68806f]">
                    Holdout AUC
                  </p>
                  <p className="mt-3 text-sm leading-6 text-[#486254]">
                    Positive rate: {Math.round(target.positive_rate * 100)}%
                  </p>
                </article>
              ))}
            </section>

            <section className="mt-6 grid gap-6 lg:grid-cols-2">
              <article className="rounded-[2rem] border border-[#dce7df] bg-white/82 p-6 shadow-sm">
                <p className="text-sm font-black uppercase tracking-[0.2em] text-[#68806f]">
                  Intended Use
                </p>
                <p className="mt-4 text-lg leading-8 text-[#41594b]">
                  {modelCard.intended_use}
                </p>
              </article>

              <article className="rounded-[2rem] border border-[#dce7df] bg-white/82 p-6 shadow-sm">
                <p className="text-sm font-black uppercase tracking-[0.2em] text-[#68806f]">
                  Safety Boundaries
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {modelCard.not_intended_for.map((item) => (
                    <span
                      key={item}
                      className="rounded-full bg-[#f5d7c8] px-3 py-1 text-sm font-black text-[#6d2f1f]"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </article>
            </section>

            <section className="mt-6 rounded-[2rem] border border-[#dce7df] bg-white/82 p-6 shadow-sm">
              <p className="text-sm font-black uppercase tracking-[0.2em] text-[#68806f]">
                Evaluation Notes
              </p>
              <div className="mt-4 grid gap-3 md:grid-cols-2">
                {modelCard.evaluation_notes.map((note) => (
                  <p
                    key={note}
                    className="rounded-2xl bg-[#f8fbf8] p-4 text-sm font-bold leading-6 text-[#486254]"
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
