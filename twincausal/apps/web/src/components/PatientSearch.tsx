"use client";

import Link from "next/link";
import { useDeferredValue, useState } from "react";

import { WorklistItem, formatPercent, priorityTone } from "@/lib/patient-flow";

type PatientSearchProps = {
  patients: WorklistItem[];
};

export function PatientSearch({ patients }: PatientSearchProps) {
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query.trim().toLowerCase());

  const filteredPatients = patients
    .filter((patient) => {
      if (!deferredQuery) {
        return true;
      }

        return (
          patient.patient_id.toLowerCase().includes(deferredQuery) ||
          patient.site_id.toLowerCase().includes(deferredQuery) ||
          patient.top_disease.toLowerCase().includes(deferredQuery)
        );
      })
    .slice(0, 8);

  return (
    <section className="rounded-[2rem] border border-[#dce7df] bg-white/82 p-6 shadow-sm">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="text-sm font-black uppercase tracking-[0.2em] text-[#64748b]">
            Patient Explorer
          </p>
          <h2 className="mt-3 text-3xl font-black tracking-[-0.04em] text-[#162235]">
            Search the cohort and open a patient case
          </h2>
        </div>
        <span className="rounded-full bg-[#dde7f2] px-4 py-2 text-sm font-black text-[#24364f]">
          {patients.length} loaded
        </span>
      </div>

      <input
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search by patient ID, site, or top disease..."
        className="mt-6 w-full rounded-2xl border border-[#d6dee8] bg-[#f8fafc] px-5 py-4 text-base font-bold text-[#24364f] outline-none transition placeholder:text-[#94a3b8] focus:border-[#24364f] focus:bg-white"
      />

      <div className="mt-4 grid gap-3">
        {filteredPatients.map((patient) => (
          <Link
            key={patient.patient_id}
            href={`/patients/${patient.patient_id}`}
            className="grid gap-3 rounded-2xl bg-[#f8fafc] p-4 transition hover:-translate-y-0.5 hover:bg-[#eef3f9] md:grid-cols-[1fr_120px_180px_140px]"
          >
            <div>
              <p className="text-xs font-black uppercase tracking-[0.18em] text-[#64748b]">
                {patient.site_id}
              </p>
              <p className="mt-1 text-lg font-black text-[#162235]">
                {patient.patient_id}
              </p>
            </div>
            <div>
              <p className="text-xs font-black uppercase tracking-[0.18em] text-[#64748b]">
                Top Risk
              </p>
              <p className="mt-1 text-lg font-black text-[#162235]">
                {formatPercent(patient.top_risk)}
              </p>
            </div>
            <div>
              <p className="text-xs font-black uppercase tracking-[0.18em] text-[#64748b]">
                Disease
              </p>
              <p className="mt-1 text-sm font-black text-[#162235]">
                {patient.top_disease}
              </p>
            </div>
            <div>
              <p className="text-xs font-black uppercase tracking-[0.18em] text-[#64748b]">
                Priority
              </p>
              <p
                className={`mt-1 inline-flex rounded-full px-3 py-1 text-xs font-black uppercase tracking-[0.12em] ${priorityTone(
                  patient.priority_band,
                )}`}
              >
                {patient.priority_band}
              </p>
            </div>
          </Link>
        ))}
      </div>

      {!filteredPatients.length ? (
        <p className="mt-4 rounded-2xl bg-[#f8fafc] p-4 text-sm font-bold text-[#64748b]">
          No matching patient profiles found.
        </p>
      ) : null}
    </section>
  );
}
