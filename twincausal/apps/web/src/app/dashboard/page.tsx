import Link from "next/link";

import { AppNav } from "@/components/AppNav";
import { MetricBarChart } from "@/components/Charts";
import { SectionHeader } from "@/components/SectionHeader";
import { StatusPill } from "@/components/StatusPill";
import { API_BASE_URL, tryFetchApi } from "@/lib/api";

type Health = {
  status: string;
  service: string;
  version: string;
};

type Project = {
  id: string;
  name: string;
  status: string;
  federated_sites: number;
  patient_twins: number;
  disease_targets: string[];
  lifestyle_factors: string[];
};

type Site = {
  id: string;
  status: string;
  patient_count: number;
};

type FederationSummary = {
  site_count: number;
  total_patients: number;
  disease_metrics: Record<string, { mean_auc: number | null }>;
};

type RiskResponse = {
  count: number;
};

type CausalSummary = {
  method: string;
  targets: Record<string, unknown>;
};

type CounterfactualSummary = {
  method: string;
  scenarios: Record<string, unknown>;
};

const demoStages = [
  {
    label: "1. Federation",
    title: "Train across site boundaries",
    detail: "Show local updates and aggregate metrics without centralizing raw rows.",
    href: "/federation",
  },
  {
    label: "2. Digital Twin",
    title: "Rank patient disease risks",
    detail: "Search a patient twin and open a full risk-to-simulation trace.",
    href: "/risks",
  },
  {
    label: "3. Causal Layer",
    title: "Explain lifestyle contributors",
    detail: "Reveal adjusted lifestyle signals behind predicted risk patterns.",
    href: "/causes",
  },
  {
    label: "4. Counterfactual",
    title: "Simulate what-if scenarios",
    detail: "Compare baseline vs simulated risk deltas after lifestyle changes.",
    href: "/simulations",
  },
];

function formatNumber(value: number | undefined) {
  return typeof value === "number" ? value.toLocaleString("en-US") : "--";
}

function meanAuc(summary: FederationSummary | null) {
  const aucs = Object.values(summary?.disease_metrics ?? {})
    .map((metric) => metric.mean_auc)
    .filter((value): value is number => typeof value === "number");

  if (!aucs.length) {
    return "--";
  }

  return (aucs.reduce((total, value) => total + value, 0) / aucs.length).toFixed(3);
}

export default async function DashboardPage() {
  const [
    health,
    projects,
    sites,
    federation,
    risks,
    causal,
    counterfactual,
  ] = await Promise.all([
    tryFetchApi<Health>("/health"),
    tryFetchApi<Project[]>("/projects"),
    tryFetchApi<Site[]>("/sites"),
    tryFetchApi<FederationSummary>("/federation/summary"),
    tryFetchApi<RiskResponse>("/digital-twin/patient-risks?limit=1"),
    tryFetchApi<CausalSummary>("/causal/summary"),
    tryFetchApi<CounterfactualSummary>("/causal/counterfactual-summary"),
  ]);

  const connected = Boolean(health);
  const connectedSites = sites?.filter((site) => site.status === "connected").length;
  const project = projects?.[0];
  const siteChartData =
    sites?.map((site) => ({
      name: site.id,
      value: site.patient_count,
    })) ?? [];
  const diseaseChartData = Object.entries(federation?.disease_metrics ?? {})
    .slice(0, 6)
    .map(([disease, metric]) => ({
      name: disease
        .replaceAll("_", " ")
        .replace(/\b\w/g, (letter) => letter.toUpperCase())
        .split(" ")
        .slice(0, 2)
        .join(" "),
      value: metric.mean_auc ?? 0,
    }));

  const overviewCards = [
    {
      label: "API Status",
      value: health?.status.toUpperCase() ?? "OFFLINE",
      detail: health
        ? `${health.service} v${health.version}`
        : "Start FastAPI to activate live dashboard",
    },
    {
      label: "Federated Sites",
      value: formatNumber(federation?.site_count ?? sites?.length),
      detail: `${connectedSites ?? "--"} connected site nodes`,
    },
    {
      label: "Patient Twins",
      value: formatNumber(federation?.total_patients ?? risks?.count),
      detail: "Generated from synthetic time-series artifacts",
    },
    {
      label: "Mean AUC",
      value: meanAuc(federation),
      detail: "Aggregated disease-risk model signal",
    },
  ];

  return (
    <main className="min-h-screen bg-[#eef4ef] px-6 py-8 text-[#10251b] md:px-10">
      <section className="mx-auto max-w-7xl">
        <AppNav badge={connected ? "Command Center" : "Backend Offline"} />

        <header className="mt-12 grid gap-8 lg:grid-cols-[1fr_0.78fr]">
          <SectionHeader
            eyebrow="Live Research Workspace"
            title="One command center for the full TwinCausal pipeline."
            description="Use this dashboard during interviews to prove the app is not static: it checks backend health, reads generated artifacts, and links into each stage of the federated digital twin workflow."
          />

          <aside className="rounded-[2rem] bg-[#10251b] p-6 text-white shadow-2xl shadow-[#173f2a]/15">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-[#a8c5b3]">
                  Demo Readiness
                </p>
                <h2 className="mt-3 text-3xl font-black tracking-[-0.04em]">
                  {connected ? "Backend connected" : "Waiting for backend"}
                </h2>
              </div>
              <StatusPill connected={connected} />
            </div>
            <div className="mt-6 grid gap-3">
              {[
                ["Disease risks", risks ? "Ready" : "Missing"],
                ["Causal analysis", causal ? "Ready" : "Missing"],
                ["Counterfactuals", counterfactual ? "Ready" : "Missing"],
              ].map(([label, status]) => (
                <div
                  key={label}
                  className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/8 p-4"
                >
                  <span className="text-sm font-bold text-[#d9eadf]">{label}</span>
                  <span className="text-sm font-black text-[#d8f36a]">
                    {status}
                  </span>
                </div>
              ))}
            </div>
            <p className="mt-5 rounded-2xl bg-white/8 p-4 text-sm leading-6 text-[#d9eadf]">
              API root: {API_BASE_URL}
            </p>
          </aside>
        </header>

        <section className="mt-10 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {overviewCards.map((card) => (
            <article
              key={card.label}
              className="rounded-[1.5rem] border border-[#dce7df] bg-white/82 p-5 shadow-sm"
            >
              <p className="text-sm font-black uppercase tracking-[0.16em] text-[#68806f]">
                {card.label}
              </p>
              <p className="mt-3 text-4xl font-black text-[#173f2a]">
                {card.value}
              </p>
              <p className="mt-2 text-sm leading-6 text-[#486254]">
                {card.detail}
              </p>
            </article>
          ))}
        </section>

        <section className="mt-6 grid gap-6 lg:grid-cols-[0.78fr_1.22fr]">
          <article className="rounded-[2rem] border border-[#dce7df] bg-white/82 p-6 shadow-sm">
            <p className="text-sm font-black uppercase tracking-[0.2em] text-[#68806f]">
              Active Project
            </p>
            <h2 className="mt-3 text-3xl font-black tracking-[-0.04em] text-[#173f2a]">
              {project?.name ?? "Lifestyle Risk Twin MVP"}
            </h2>
            <p className="mt-3 leading-7 text-[#486254]">
              {project
                ? `${project.disease_targets.length} disease targets, ${project.lifestyle_factors.length} lifestyle factors, and ${project.federated_sites} federated sites.`
                : "Start the backend to load the active project registry."}
            </p>
            <div className="mt-6 grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-[#f8fbf8] p-4">
                <p className="text-sm font-bold text-[#68806f]">Project Twins</p>
                <p className="mt-1 text-2xl font-black">
                  {formatNumber(project?.patient_twins)}
                </p>
              </div>
              <div className="rounded-2xl bg-[#f8fbf8] p-4">
                <p className="text-sm font-bold text-[#68806f]">Status</p>
                <p className="mt-1 text-2xl font-black capitalize">
                  {project?.status ?? "--"}
                </p>
              </div>
            </div>
          </article>

          <article className="rounded-[2rem] border border-[#dce7df] bg-white/82 p-6 shadow-sm">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div>
                <p className="text-sm font-black uppercase tracking-[0.2em] text-[#68806f]">
                  Interview Demo Flow
                </p>
                <h2 className="mt-3 text-3xl font-black tracking-[-0.04em]">
                  Follow the data through the system
                </h2>
              </div>
              <Link
                href="/simulations"
                className="rounded-full bg-[#173f2a] px-5 py-3 text-center text-sm font-black text-white"
              >
                Jump to Wow Demo
              </Link>
            </div>

            <div className="mt-6 grid gap-3 md:grid-cols-2">
              {demoStages.map((stage) => (
                <Link
                  key={stage.href}
                  href={stage.href}
                  className="rounded-[1.25rem] bg-[#f8fbf8] p-5 transition hover:-translate-y-0.5 hover:bg-[#f2f7f1]"
                >
                  <p className="text-xs font-black uppercase tracking-[0.18em] text-[#68806f]">
                    {stage.label}
                  </p>
                  <h3 className="mt-2 text-xl font-black text-[#173f2a]">
                    {stage.title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-[#486254]">
                    {stage.detail}
                  </p>
                </Link>
              ))}
            </div>
          </article>
        </section>

        <section className="mt-6 grid gap-6 lg:grid-cols-2">
          <article className="rounded-[2rem] border border-[#dce7df] bg-white/82 p-6 shadow-sm">
            <p className="text-sm font-black uppercase tracking-[0.2em] text-[#68806f]">
              Site Cohort Scale
            </p>
            <h2 className="mt-3 text-3xl font-black tracking-[-0.04em]">
              Patient records by federated site
            </h2>
            <div className="mt-5">
              <MetricBarChart data={siteChartData} valueLabel="Patients" />
            </div>
          </article>

          <article className="rounded-[2rem] border border-[#dce7df] bg-white/82 p-6 shadow-sm">
            <p className="text-sm font-black uppercase tracking-[0.2em] text-[#68806f]">
              Model Signal
            </p>
            <h2 className="mt-3 text-3xl font-black tracking-[-0.04em]">
              Aggregated disease-risk AUC
            </h2>
            <div className="mt-5">
              <MetricBarChart data={diseaseChartData} valueLabel="Mean AUC" />
            </div>
          </article>
        </section>
      </section>
    </main>
  );
}
