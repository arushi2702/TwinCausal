"use client";

import Link from "next/link";
import { useDeferredValue, useState } from "react";

type PatientSearchItem = {
  patient_id: string;
  site_id: string;
  topDisease: string;
  topRisk: number;
};

type PatientSearchProps = {
  patients: PatientSearchItem[];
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
        patient.topDisease.toLowerCase().includes(deferredQuery)
      );
    })
    .slice(0, 8);

  return (
    <section className="rounded-[2rem] border border-[#dce7df] bg-white/82 p-6 shadow-sm">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="text-sm font-black uppercase tracking-[0.2em] text-[#68806f]">
            Patient Explorer
          </p>
          <h2 className="mt-3 text-3xl font-black tracking-[-0.04em]">
            Search a twin and open the full trace
          </h2>
        </div>
        <span className="rounded-full bg-[#e2f0df] px-4 py-2 text-sm font-black text-[#173f2a]">
          {patients.length} loaded
        </span>
      </div>

      <input
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search by patient ID, site, or top disease..."
        className="mt-6 w-full rounded-2xl border border-[#c8d8ce] bg-[#f8fbf8] px-5 py-4 text-base font-bold text-[#173f2a] outline-none transition placeholder:text-[#8a9b8f] focus:border-[#173f2a] focus:bg-white"
      />

      <div className="mt-4 grid gap-3">
        {filteredPatients.map((patient) => (
          <Link
            key={patient.patient_id}
            href={`/patients/${patient.patient_id}`}
            className="grid gap-3 rounded-2xl bg-[#f8fbf8] p-4 transition hover:-translate-y-0.5 hover:bg-[#f2f7f1] md:grid-cols-[1fr_120px_180px]"
          >
            <div>
              <p className="text-xs font-black uppercase tracking-[0.18em] text-[#68806f]">
                {patient.site_id}
              </p>
              <p className="mt-1 text-lg font-black text-[#173f2a]">
                {patient.patient_id}
              </p>
            </div>
            <div>
              <p className="text-xs font-black uppercase tracking-[0.18em] text-[#68806f]">
                Top Risk
              </p>
              <p className="mt-1 text-lg font-black text-[#173f2a]">
                {Math.round(patient.topRisk * 100)}%
              </p>
            </div>
            <div>
              <p className="text-xs font-black uppercase tracking-[0.18em] text-[#68806f]">
                Disease
              </p>
              <p className="mt-1 text-sm font-black text-[#173f2a]">
                {patient.topDisease}
              </p>
            </div>
          </Link>
        ))}
      </div>

      {!filteredPatients.length ? (
        <p className="mt-4 rounded-2xl bg-[#f8fbf8] p-4 text-sm font-bold text-[#68806f]">
          No matching patient twins found.
        </p>
      ) : null}
    </section>
  );
}
