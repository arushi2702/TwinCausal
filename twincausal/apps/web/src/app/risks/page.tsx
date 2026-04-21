import Link from "next/link";

import { AppNav } from "@/components/AppNav";
import { PatientSearch } from "@/components/PatientSearch";
import { SectionHeader } from "@/components/SectionHeader";
import {
  WorklistResponse,
  formatPercent,
  labelize,
  priorityCopy,
  priorityTone,
  recommendedAction,
  scenarioLabel,
} from "@/lib/patient-flow";
import { tryFetchApi } from "@/lib/api";

function groupCount(items: WorklistResponse["items"], band: "high" | "moderate" | "monitor") {
  return items.filter((item) => item.priority_band === band).length;
}

export default async function RisksPage() {
  const response = await tryFetchApi<WorklistResponse>("/digital-twin/worklist?limit=24");
  const patients = response?.items ?? [];
  const highlighted = patients.slice(0, 3);

  return (
    <main className="min-h-screen bg-[#edf2f7] px-6 py-8 text-[#162235] md:px-10">
      <section className="mx-auto max-w-7xl">
        <AppNav badge={response ? "Cohort explorer" : "Cohort explorer"} />

        <header className="mt-12 grid gap-8 lg:grid-cols-[1fr_0.74fr]">
          <SectionHeader
            eyebrow="Cohort Explorer"
            title="Browse the synthetic cohort and identify which patient stories are most informative."
            description="This page is the bridge between cohort-level findings and individual case studies. It organizes patients by priority, current risk, likely drivers, and the most promising planning scenario."
          />

          <aside className="rounded-[2rem] bg-[#24364f] p-6 text-white shadow-2xl shadow-[#24364f]/15">
            <p className="text-sm font-semibold text-[#c8d5e6]">
              Cohort mix
            </p>
            <div className="mt-5 grid gap-3">
              {[
                ["High priority", groupCount(patients, "high")],
                ["Moderate priority", groupCount(patients, "moderate")],
                ["Monitor", groupCount(patients, "monitor")],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/8 p-4"
                >
                  <span className="text-sm font-bold text-[#dbe7f5]">{label}</span>
                  <span className="text-2xl font-black text-[#dbe7f5]">{value}</span>
                </div>
              ))}
            </div>
          </aside>
        </header>

        {!response ? (
          <section className="mt-10 rounded-[2rem] border border-[#d6dee8] bg-white/90 p-6">
            <h2 className="text-2xl font-black text-[#162235]">
              Start the FastAPI backend to populate the patient workbench.
            </h2>
          </section>
        ) : (
          <>
            <section className="mt-10 grid gap-5 lg:grid-cols-3">
              {highlighted.map((patient, index) => (
                <article
                  key={patient.patient_id}
                  className="rounded-[1.8rem] border border-[#d6dee8] bg-white/90 p-6 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-black uppercase tracking-[0.18em] text-[#64748b]">
                        Queue spot {index + 1}
                      </p>
                      <h2 className="mt-2 text-2xl font-black text-[#162235]">
                        {patient.patient_id}
                      </h2>
                      <p className="mt-1 text-sm font-bold uppercase tracking-[0.14em] text-[#64748b]">
                        {patient.site_id}
                      </p>
                    </div>
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-black uppercase tracking-[0.12em] ${priorityTone(
                        patient.priority_band,
                      )}`}
                    >
                      {patient.priority_band}
                    </span>
                  </div>

                  <div className="mt-5 grid gap-3">
                    <div className="rounded-2xl bg-[#f8fafc] p-4">
                      <p className="text-xs font-black uppercase tracking-[0.18em] text-[#64748b]">
                        Primary risk
                      </p>
                      <p className="mt-2 text-lg font-black text-[#162235]">
                        {labelize(patient.top_disease)}
                      </p>
                      <p className="text-sm font-bold text-[#475569]">
                        {formatPercent(patient.top_risk)} predicted risk
                      </p>
                    </div>
                    <div className="rounded-2xl bg-[#f8fafc] p-4">
                      <p className="text-xs font-black uppercase tracking-[0.18em] text-[#64748b]">
                        Next review step
                      </p>
                      <p className="mt-2 text-sm font-bold leading-6 text-[#162235]">
                        {recommendedAction(patient)}
                      </p>
                    </div>
                  </div>

                  <Link
                    href={`/patients/${patient.patient_id}`}
                    className="mt-5 inline-flex rounded-full bg-[#24364f] px-5 py-3 text-sm font-black text-white"
                  >
                    Open profile
                  </Link>
                </article>
              ))}
            </section>

            <div className="mt-6">
              <PatientSearch patients={patients} />
            </div>

            <section className="mt-6 grid gap-5">
              {patients.map((patient) => (
                <Link
                  key={patient.patient_id}
                  href={`/patients/${patient.patient_id}`}
                  className="rounded-[1.75rem] border border-[#d6dee8] bg-white/90 p-6 shadow-sm"
                >
                  <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
                    <div>
                      <div className="flex flex-wrap items-center gap-3">
                        <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#64748b]">
                          {patient.site_id}
                        </p>
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-black uppercase tracking-[0.12em] ${priorityTone(
                            patient.priority_band,
                          )}`}
                        >
                          {patient.priority_band}
                        </span>
                      </div>
                      <h2 className="mt-2 text-2xl font-black text-[#162235]">
                        {patient.patient_id}
                      </h2>
                      <p className="mt-3 max-w-2xl text-sm leading-6 text-[#475569]">
                        {priorityCopy(patient)}
                      </p>
                    </div>

                    <div className="grid gap-3 md:grid-cols-3">
                      <div className="rounded-2xl bg-[#f8fafc] p-4">
                        <p className="text-xs font-black uppercase tracking-[0.18em] text-[#64748b]">
                          Risk
                        </p>
                        <p className="mt-2 font-black text-[#162235]">
                          {labelize(patient.top_disease)}
                        </p>
                        <p className="text-sm font-bold text-[#475569]">
                          {formatPercent(patient.top_risk)}
                        </p>
                      </div>
                      <div className="rounded-2xl bg-[#f8fafc] p-4">
                        <p className="text-xs font-black uppercase tracking-[0.18em] text-[#64748b]">
                          Drivers
                        </p>
                        <p className="mt-2 text-sm font-black text-[#162235]">
                          {patient.top_contributors.length
                            ? patient.top_contributors
                                .slice(0, 2)
                                .map((entry) => labelize(entry.name))
                                .join(", ")
                            : "Awaiting analysis"}
                        </p>
                      </div>
                      <div className="rounded-2xl bg-[#f8fafc] p-4">
                        <p className="text-xs font-black uppercase tracking-[0.18em] text-[#64748b]">
                          Best scenario
                        </p>
                        <p className="mt-2 text-sm font-black text-[#162235]">
                          {scenarioLabel(patient.best_scenario)}
                        </p>
                        <p className="text-sm font-bold text-[#475569]">
                          {formatPercent(patient.best_case_delta, 1)}
                        </p>
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </section>
          </>
        )}
      </section>
    </main>
  );
}
