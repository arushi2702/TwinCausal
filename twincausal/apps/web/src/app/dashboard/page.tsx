import Link from "next/link";

import { AppNav } from "@/components/AppNav";
import { MetricBarChart } from "@/components/Charts";
import { EmptyWorkspaceState } from "@/components/EmptyWorkspaceState";
import { SectionHeader } from "@/components/SectionHeader";
import { StatusPill } from "@/components/StatusPill";
import { WorkflowGuide } from "@/components/WorkflowGuide";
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

const workflowStages = [
  {
    label: "1. Network",
    title: "Distributed learning across sites",
    detail: "The study simulates multiple sites that keep raw rows local while sharing aggregate updates.",
    href: "/federation",
  },
  {
    label: "2. Patients",
    title: "Patient-level digital twins",
    detail: "Each patient profile summarizes time-series trends into a risk, explanation, and planning view.",
    href: "/risks",
  },
  {
    label: "3. Insights",
    title: "Population-level findings",
    detail: "The cohort view shows which lifestyle signals appear most relevant after adjustment.",
    href: "/causes",
  },
  {
    label: "4. Planning",
    title: "Projected intervention response",
    detail: "Planning scenarios estimate how healthier patterns might change the current risk outlook.",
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
        : "Start FastAPI to activate the workspace",
    },
    {
      label: "Federated Sites",
      value: formatNumber(federation?.site_count ?? sites?.length),
      detail: `${connectedSites ?? "--"} connected site nodes`,
    },
    {
      label: "Patient Twins",
      value: formatNumber(federation?.total_patients ?? risks?.count),
      detail: "Built from synthetic longitudinal records",
    },
    {
      label: "Mean AUC",
      value: meanAuc(federation),
      detail: "Average signal across disease targets",
    },
  ];

  return (
    <main className="min-h-screen bg-[#edf2f7] px-6 py-8 text-[#162235] md:px-10">
      <section className="mx-auto max-w-7xl">
        <AppNav badge={connected ? "Study design" : "Study design"} />

        <header className="mt-12 grid gap-8 lg:grid-cols-[1fr_0.78fr]">
          <SectionHeader
            eyebrow="Study Design"
            title="How the TwinCausal study is structured from site network to patient story."
            description="This page explains the architecture of the project: how the federated cohort is organized, how patient twins are derived, and how cohort-level findings connect to patient-level planning."
          />

          <aside className="rounded-[2rem] bg-[#24364f] p-6 text-white shadow-2xl shadow-[#24364f]/15">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-[#c8d5e6]">
                  Research status
                </p>
                <h2 className="mt-3 text-3xl font-black tracking-[-0.04em]">
                  {connected ? "Study artifacts connected" : "Narrative available without backend"}
                </h2>
              </div>
              <StatusPill connected={connected} />
            </div>
            <div className="mt-6 grid gap-3">
              {[
                ["Disease risks", risks ? "Ready" : "Missing"],
                ["Population insights", causal ? "Ready" : "Missing"],
                ["Planning scenarios", counterfactual ? "Ready" : "Missing"],
              ].map(([label, status]) => (
                <div
                  key={label}
                  className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/8 p-4"
                >
                  <span className="text-sm font-bold text-[#dbe7f5]">{label}</span>
                  <span className="text-sm font-black text-[#dbe7f5]">
                    {status}
                  </span>
                </div>
              ))}
            </div>
            <p className="mt-5 rounded-2xl bg-white/8 p-4 text-sm leading-6 text-[#dbe7f5]">
              API root: {API_BASE_URL}
            </p>
          </aside>
        </header>

        <section className="mt-10 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {overviewCards.map((card) => (
            <article
              key={card.label}
              className="rounded-[1.5rem] border border-[#d6dee8] bg-white/90 p-5 shadow-sm"
            >
              <p className="text-sm font-black uppercase tracking-[0.16em] text-[#64748b]">
                {card.label}
              </p>
              <p className="mt-3 text-4xl font-black text-[#162235]">
                {card.value}
              </p>
              <p className="mt-2 text-sm leading-6 text-[#475569]">
                {card.detail}
              </p>
            </article>
          ))}
        </section>

        <section className="mt-6 grid gap-6 lg:grid-cols-[0.78fr_1.22fr]">
          <article className="rounded-[2rem] border border-[#d6dee8] bg-white/90 p-6 shadow-sm">
            <p className="text-sm font-black uppercase tracking-[0.2em] text-[#64748b]">
              Research Aim
            </p>
            <h2 className="mt-3 text-3xl font-black tracking-[-0.04em] text-[#162235]">
              {project?.name ?? "Lifestyle Risk Twin MVP"}
            </h2>
            <p className="mt-3 leading-7 text-[#475569]">
              {project
                ? `${project.disease_targets.length} disease targets, ${project.lifestyle_factors.length} lifestyle factors, and ${project.federated_sites} federated sites.`
                : "This study explores whether distributed time-series health records can support risk review and lifestyle-informed planning."}
            </p>
            <div className="mt-6 grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-[#f8fafc] p-4">
                <p className="text-sm font-bold text-[#64748b]">Patient twins</p>
                <p className="mt-1 text-2xl font-black">
                  {formatNumber(project?.patient_twins)}
                </p>
              </div>
              <div className="rounded-2xl bg-[#f8fafc] p-4">
                <p className="text-sm font-bold text-[#64748b]">Study status</p>
                <p className="mt-1 text-2xl font-black capitalize">
                  {project?.status ?? "--"}
                </p>
              </div>
            </div>
          </article>

          <article className="rounded-[2rem] border border-[#d6dee8] bg-white/90 p-6 shadow-sm">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div>
                <p className="text-sm font-black uppercase tracking-[0.2em] text-[#64748b]">
                  Research Flow
                </p>
                <h2 className="mt-3 text-3xl font-black tracking-[-0.04em] text-[#162235]">
                  Move from study structure to a concrete patient story
                </h2>
              </div>
              <Link
                href="/"
                className="rounded-full bg-[#24364f] px-5 py-3 text-center text-sm font-black text-white"
              >
                Open research summary
              </Link>
            </div>

            <div className="mt-6 grid gap-3 md:grid-cols-2">
              {workflowStages.map((stage) => (
                <Link
                  key={stage.href}
                  href={stage.href}
                  className="rounded-[1.25rem] bg-[#f8fafc] p-5 transition hover:-translate-y-0.5 hover:bg-[#eef3f9]"
                >
                  <p className="text-xs font-black uppercase tracking-[0.18em] text-[#64748b]">
                    {stage.label}
                  </p>
                  <h3 className="mt-2 text-xl font-black text-[#162235]">
                    {stage.title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-[#475569]">
                    {stage.detail}
                  </p>
                </Link>
              ))}
            </div>
          </article>
        </section>

        {!connected ? (
          <div className="mt-6 grid gap-6">
            <EmptyWorkspaceState
              title="The overview page explains the structure of the system."
              description="This page exists to orient first-time users. Once the backend is available, it becomes the operational summary for site coverage, patient volume, and overall model quality."
              bullets={[
                "System status and which layers are currently available",
                "How many participating sites and patient twins are in scope",
                "A guided path from the network layer to patient-level review",
              ]}
              primaryHref="/"
              primaryLabel="Open the queue"
              secondaryHref="/risks"
              secondaryLabel="Open the workbench"
            />

            <WorkflowGuide
              title="What each area of the product is for"
              steps={[
                {
                  label: "Queue",
                  title: "Review who needs attention first",
                  description: "The home screen prioritizes patients and suggests the next review step.",
                  href: "/",
                },
                {
                  label: "Workbench",
                  title: "Open a patient profile",
                  description: "Use this when you want ranked risk, contributors, and planning options in one place.",
                  href: "/risks",
                },
                {
                  label: "Population",
                  title: "Study cohort-wide patterns",
                  description: "This is where lifestyle-risk relationships are summarized for the full synthetic cohort.",
                  href: "/causes",
                },
                {
                  label: "Network",
                  title: "Inspect federated learning behavior",
                  description: "Use this to understand site participation, privacy controls, and aggregate model quality.",
                  href: "/federation",
                },
              ]}
            />
          </div>
        ) : null}

        <section className="mt-6 grid gap-6 lg:grid-cols-2">
          <article className="rounded-[2rem] border border-[#d6dee8] bg-white/90 p-6 shadow-sm">
            <p className="text-sm font-black uppercase tracking-[0.2em] text-[#64748b]">
              Site Cohort Scale
            </p>
            <h2 className="mt-3 text-3xl font-black tracking-[-0.04em] text-[#162235]">
              Patient records by federated site
            </h2>
            <div className="mt-5">
              <MetricBarChart data={siteChartData} valueLabel="Patients" />
            </div>
          </article>

          <article className="rounded-[2rem] border border-[#d6dee8] bg-white/90 p-6 shadow-sm">
            <p className="text-sm font-black uppercase tracking-[0.2em] text-[#64748b]">
              Model Summary
            </p>
            <h2 className="mt-3 text-3xl font-black tracking-[-0.04em] text-[#162235]">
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
