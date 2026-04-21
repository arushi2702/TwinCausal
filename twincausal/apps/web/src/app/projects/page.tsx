import { AppNav } from "@/components/AppNav";
import { SectionHeader } from "@/components/SectionHeader";
import { StatusPill } from "@/components/StatusPill";
import { tryFetchApi } from "@/lib/api";

type Project = {
  id: string;
  name: string;
  status: string;
  description: string;
  federated_sites: number;
  patient_twins: number;
  disease_targets: string[];
  lifestyle_factors: string[];
};

type Site = {
  id: string;
  name: string;
  status: string;
  region: string;
  patient_count: number;
  data_modalities: string[];
  last_sync: string;
};

function labelize(value: string) {
  return value
    .replaceAll("_", " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export default async function ProjectsPage() {
  const [projects, sites] = await Promise.all([
    tryFetchApi<Project[]>("/projects"),
    tryFetchApi<Site[]>("/sites"),
  ]);

  const connected = Boolean(projects && sites);
  const activeProject = projects?.[0];

  return (
    <main className="min-h-screen bg-[#eef4ef] px-6 py-8 text-[#10251b] md:px-10">
      <section className="mx-auto max-w-7xl">
        <AppNav badge={connected ? "Project registry" : "Offline"} />

        <header className="mt-12 grid gap-8 lg:grid-cols-[1fr_0.72fr]">
          <SectionHeader
            eyebrow="Project Registry"
            title="Workspace metadata for the TwinCausal environment."
            description="This page reads the project and site registry from FastAPI so the workspace can surface backend-managed metadata rather than static placeholders."
          />

          <aside className="rounded-[2rem] bg-[#10251b] p-6 text-white shadow-2xl shadow-[#173f2a]/15">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-[#a8c5b3]">
                  Registry Status
                </p>
                <h2 className="mt-3 text-3xl font-black tracking-[-0.04em]">
                  {connected ? "Metadata live" : "Start backend"}
                </h2>
              </div>
              <StatusPill connected={connected} />
            </div>
            <div className="mt-6 grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-white/10 bg-white/8 p-4">
                <p className="text-sm text-[#a8c5b3]">Projects</p>
                <p className="mt-2 text-4xl font-black text-[#d8f36a]">
                  {projects?.length ?? "--"}
                </p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/8 p-4">
                <p className="text-sm text-[#a8c5b3]">Sites</p>
                <p className="mt-2 text-4xl font-black text-[#d8f36a]">
                  {sites?.length ?? "--"}
                </p>
              </div>
            </div>
          </aside>
        </header>

        {!connected ? (
          <section className="mt-10 rounded-[2rem] border border-[#d9896a]/40 bg-white/80 p-6">
            <h2 className="text-2xl font-black text-[#173f2a]">
              Start the FastAPI backend to load live project metadata.
            </h2>
          </section>
        ) : (
          <>
            <section className="mt-10 rounded-[2rem] border border-[#dce7df] bg-white/82 p-6 shadow-sm">
              <p className="text-sm font-black uppercase tracking-[0.2em] text-[#68806f]">
                Active Workspace
              </p>
              <div className="mt-4 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
                <div>
                  <h2 className="text-3xl font-black tracking-[-0.04em] text-[#173f2a]">
                    {activeProject?.name}
                  </h2>
                  <p className="mt-3 max-w-3xl leading-7 text-[#486254]">
                    {activeProject?.description}
                  </p>
                </div>
                <span className="rounded-full bg-[#e2f0df] px-4 py-2 text-sm font-black uppercase tracking-[0.14em] text-[#173f2a]">
                  {activeProject?.status}
                </span>
              </div>

              <div className="mt-6 grid gap-3 md:grid-cols-4">
                {[
                  ["Sites", activeProject?.federated_sites],
                  ["Patient Twins", activeProject?.patient_twins],
                  ["Disease Targets", activeProject?.disease_targets.length],
                  ["Lifestyle Factors", activeProject?.lifestyle_factors.length],
                ].map(([label, value]) => (
                  <div key={label} className="rounded-2xl bg-[#f8fbf8] p-4">
                    <p className="text-sm font-bold text-[#68806f]">{label}</p>
                    <p className="mt-1 text-3xl font-black text-[#173f2a]">
                      {typeof value === "number"
                        ? value.toLocaleString("en-US")
                        : "--"}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            <section className="mt-6 grid gap-5 lg:grid-cols-3">
              {sites?.map((site) => (
                <article
                  key={site.id}
                  className="rounded-[1.75rem] border border-[#dce7df] bg-white/82 p-6 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-black uppercase tracking-[0.18em] text-[#68806f]">
                        {site.region}
                      </p>
                      <h3 className="mt-2 text-xl font-black text-[#173f2a]">
                        {site.name}
                      </h3>
                    </div>
                    <span className="rounded-full bg-[#e2f0df] px-3 py-1 text-xs font-black capitalize text-[#173f2a]">
                      {site.status.replaceAll("_", " ")}
                    </span>
                  </div>

                  <p className="mt-5 text-4xl font-black text-[#173f2a]">
                    {site.patient_count.toLocaleString("en-US")}
                  </p>
                  <p className="mt-1 text-sm font-bold text-[#68806f]">
                    local patient records
                  </p>

                  <div className="mt-5 flex flex-wrap gap-2">
                    {site.data_modalities.map((modality) => (
                      <span
                        key={modality}
                        className="rounded-full bg-[#f8fbf8] px-3 py-1 text-xs font-bold text-[#486254]"
                      >
                        {labelize(modality)}
                      </span>
                    ))}
                  </div>
                </article>
              ))}
            </section>
          </>
        )}
      </section>
    </main>
  );
}
