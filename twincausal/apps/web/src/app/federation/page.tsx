import { AppNav } from "@/components/AppNav";
import { FederatedRoundChart, MetricBarChart } from "@/components/Charts";
import { API_BASE_URL, tryFetchApi } from "@/lib/api";

type SiteSummary = {
  site_id: string;
  patient_count: number;
  trained_targets: number;
  mean_auc: number | null;
};

type DiseaseMetric = {
  mean_auc: number | null;
  mean_positive_rate: number;
};

type FederationSummary = {
  simulation_type: string;
  site_count: number;
  total_patients: number;
  site_summaries: SiteSummary[];
  disease_metrics: Record<string, DiseaseMetric>;
};

type FederationRound = {
  round: number;
  active_sites: string[];
  dropped_sites: string[];
  participating_patients: number;
  mean_auc: number;
  privacy_noise_scale: number;
  secure_aggregation: boolean;
  aggregation_method: string;
};

type FederationHistory = {
  simulation_type: string;
  round_count: number;
  site_count: number;
  privacy_features: string[];
  rounds: FederationRound[];
};

function labelize(value: string) {
  return value
    .replaceAll("_", " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export default async function FederationPage() {
  const [summary, history] = await Promise.all([
    tryFetchApi<FederationSummary>("/federation/summary"),
    tryFetchApi<FederationHistory>("/federation/history"),
  ]);
  const siteSummaries = summary?.site_summaries ?? [];
  const diseaseMetrics = Object.entries(summary?.disease_metrics ?? {});
  const rounds = history?.rounds ?? [];
  const siteChartData = siteSummaries.map((site) => ({
    name: site.site_id,
    value: site.mean_auc ?? 0,
  }));
  const diseaseChartData = diseaseMetrics.slice(0, 6).map(([disease, metric]) => ({
    name: labelize(disease).split(" ").slice(0, 2).join(" "),
    value: metric.mean_auc ?? 0,
  }));
  const roundChartData = rounds.map((round) => ({
    round: `R${round.round}`,
    meanAuc: round.mean_auc,
    privacyNoise: round.privacy_noise_scale,
  }));

  return (
    <main className="min-h-screen bg-[#eef4ef] px-6 py-8 text-[#10251b] md:px-10">
      <section className="mx-auto max-w-7xl">
        <AppNav badge={summary ? "Live API" : "Offline"} />

        <header className="mt-12 grid gap-8 lg:grid-cols-[1fr_0.75fr]">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.24em] text-[#68806f]">
              Federated Training
            </p>
            <h1 className="mt-4 max-w-4xl text-5xl font-black tracking-[-0.05em] md:text-6xl">
              Disease-risk models trained across synthetic site boundaries.
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-8 text-[#41594b]">
              This page reads the generated federated simulation artifact from
              FastAPI and shows the site-level updates behind the demo.
            </p>
          </div>

          <div className="rounded-[2rem] bg-[#10251b] p-6 text-white shadow-2xl shadow-[#173f2a]/15">
            <p className="text-sm font-semibold text-[#a8c5b3]">
              Federated Simulation Summary
            </p>
            <div className="mt-5 grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-white/10 bg-white/8 p-4">
                <p className="text-sm text-[#a8c5b3]">Sites</p>
                <p className="mt-2 text-4xl font-black text-[#d8f36a]">
                  {summary?.site_count ?? "--"}
                </p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/8 p-4">
                <p className="text-sm text-[#a8c5b3]">Patients</p>
                <p className="mt-2 text-4xl font-black text-[#d8f36a]">
                  {summary?.total_patients ?? "--"}
                </p>
              </div>
            </div>
            <p className="mt-5 rounded-2xl bg-white/8 p-4 text-sm leading-6 text-[#d9eadf]">
              Source: {API_BASE_URL}/federation/summary
            </p>
          </div>
        </header>

        {!summary ? (
          <section className="mt-10 rounded-[2rem] border border-[#d9896a]/40 bg-white/80 p-6">
            <h2 className="text-2xl font-black text-[#173f2a]">
              Start the FastAPI backend to load live federation results.
            </h2>
            <p className="mt-3 text-[#486254]">
              Run `python -m uvicorn app.main:app --reload --port 8000` from
              `twincausal/apps/api`, then refresh this page.
            </p>
          </section>
        ) : (
          <>
            <section className="mt-10 grid gap-4 md:grid-cols-3">
              {siteSummaries.map((site) => (
                <article
                  key={site.site_id}
                  className="rounded-[1.5rem] border border-[#dce7df] bg-white/80 p-5 shadow-sm"
                >
                  <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#68806f]">
                    {site.site_id}
                  </p>
                  <p className="mt-4 text-4xl font-black text-[#173f2a]">
                    {site.mean_auc?.toFixed(3) ?? "n/a"}
                  </p>
                  <p className="mt-1 text-sm font-semibold text-[#486254]">
                    Mean AUC
                  </p>
                  <div className="mt-5 grid grid-cols-2 gap-3">
                    <div className="rounded-2xl bg-[#f4f8f3] p-3">
                      <p className="text-xs font-semibold text-[#68806f]">
                        Patients
                      </p>
                      <p className="mt-1 text-xl font-black">
                        {site.patient_count}
                      </p>
                    </div>
                    <div className="rounded-2xl bg-[#f4f8f3] p-3">
                      <p className="text-xs font-semibold text-[#68806f]">
                        Targets
                      </p>
                      <p className="mt-1 text-xl font-black">
                        {site.trained_targets}
                      </p>
                    </div>
                  </div>
                </article>
              ))}
            </section>

            <section className="mt-5 grid gap-5 lg:grid-cols-[1.2fr_0.8fr]">
              <article className="rounded-[2rem] border border-[#dce7df] bg-white/80 p-6 shadow-sm">
                <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#68806f]">
                  Federated Rounds
                </p>
                <h2 className="mt-3 text-3xl font-black tracking-[-0.03em]">
                  Training history with dropout and privacy noise
                </h2>
                <div className="mt-5">
                  <FederatedRoundChart data={roundChartData} />
                </div>
              </article>

              <article className="rounded-[2rem] bg-[#10251b] p-6 text-white shadow-2xl shadow-[#173f2a]/15">
                <p className="text-sm font-semibold text-[#a8c5b3]">
                  Privacy Story
                </p>
                <h2 className="mt-3 text-3xl font-black tracking-[-0.04em]">
                  {history?.round_count ?? "--"} simulated rounds
                </h2>
                <div className="mt-5 grid gap-3">
                  {history?.privacy_features.map((feature) => (
                    <p
                      key={feature}
                      className="rounded-2xl border border-white/10 bg-white/8 p-4 text-sm leading-6 text-[#d9eadf]"
                    >
                      {feature}
                    </p>
                  ))}
                </div>
              </article>
            </section>

            <section className="mt-5 rounded-[2rem] border border-[#dce7df] bg-white/80 p-6 shadow-sm">
              <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
                <div>
                  <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#68806f]">
                    Round Trace
                  </p>
                  <h2 className="mt-3 text-3xl font-black tracking-[-0.03em]">
                    Site participation by round
                  </h2>
                </div>
                <span className="rounded-full bg-[#e2f0df] px-4 py-2 text-sm font-bold text-[#173f2a]">
                  {history?.simulation_type.replaceAll("_", " ") ?? "history unavailable"}
                </span>
              </div>

              <div className="mt-6 grid gap-3">
                {rounds.map((round) => (
                  <div
                    key={round.round}
                    className="grid gap-3 rounded-2xl bg-[#f8fbf8] p-4 md:grid-cols-[90px_1fr_1fr_140px]"
                  >
                    <p className="font-black text-[#173f2a]">Round {round.round}</p>
                    <p className="text-sm text-[#486254]">
                      Active: {round.active_sites.join(", ")}
                    </p>
                    <p className="text-sm text-[#486254]">
                      Dropped: {round.dropped_sites.length ? round.dropped_sites.join(", ") : "none"}
                    </p>
                    <p className="text-sm font-black text-[#173f2a]">
                      AUC {round.mean_auc.toFixed(3)}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            <section className="mt-5 grid gap-5 lg:grid-cols-2">
              <article className="rounded-[2rem] border border-[#dce7df] bg-white/80 p-6 shadow-sm">
                <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#68806f]">
                  Site Performance
                </p>
                <h2 className="mt-3 text-3xl font-black tracking-[-0.03em]">
                  Mean AUC by federated site
                </h2>
                <div className="mt-5">
                  <MetricBarChart data={siteChartData} valueLabel="Mean AUC" />
                </div>
              </article>

              <article className="rounded-[2rem] border border-[#dce7df] bg-white/80 p-6 shadow-sm">
                <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#68806f]">
                  Disease Performance
                </p>
                <h2 className="mt-3 text-3xl font-black tracking-[-0.03em]">
                  Aggregated target AUC
                </h2>
                <div className="mt-5">
                  <MetricBarChart data={diseaseChartData} valueLabel="Mean AUC" />
                </div>
              </article>
            </section>

            <section className="mt-5 rounded-[2rem] border border-[#dce7df] bg-white/80 p-6 shadow-sm">
              <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
                <div>
                  <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#68806f]">
                    Aggregated Disease Metrics
                  </p>
                  <h2 className="mt-3 text-3xl font-black tracking-[-0.03em]">
                    Live model-update summary
                  </h2>
                </div>
                <span className="rounded-full bg-[#e2f0df] px-4 py-2 text-sm font-bold text-[#173f2a]">
                  {summary.simulation_type.replaceAll("_", " ")}
                </span>
              </div>

              <div className="mt-6 grid gap-3">
                {diseaseMetrics.map(([disease, metric]) => (
                  <div
                    key={disease}
                    className="grid gap-3 rounded-2xl bg-[#f8fbf8] p-4 md:grid-cols-[1fr_140px_160px]"
                  >
                    <p className="font-bold text-[#173f2a]">
                      {labelize(disease)}
                    </p>
                    <p className="text-sm text-[#486254]">
                      AUC: {metric.mean_auc?.toFixed(3) ?? "n/a"}
                    </p>
                    <p className="text-sm text-[#486254]">
                      Positive rate:{" "}
                      {Math.round(metric.mean_positive_rate * 100)}%
                    </p>
                  </div>
                ))}
              </div>
            </section>
          </>
        )}
      </section>
    </main>
  );
}
