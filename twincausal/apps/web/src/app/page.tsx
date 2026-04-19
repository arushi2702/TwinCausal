import Link from "next/link";

import { AppNav } from "@/components/AppNav";

const demoPath = [
  "Federated site simulation",
  "Digital twin risk ranking",
  "Lifestyle causal contributors",
  "Counterfactual simulation",
];

const riskPreview = [
  { name: "Type 2 Diabetes", risk: "72%", trend: "Rising" },
  { name: "Hypertension", risk: "64%", trend: "Rising" },
  { name: "Chronic Kidney Disease", risk: "38%", trend: "Stable" },
];

export default function Home() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#eef4ef] text-[#10251b]">
      <section className="relative mx-auto flex min-h-screen w-full max-w-7xl flex-col px-6 py-8 md:px-10">
        <div className="absolute left-[-12rem] top-24 h-96 w-96 rounded-full bg-[#d8f36a]/25 blur-3xl" />
        <div className="absolute bottom-12 right-[-10rem] h-[28rem] w-[28rem] rounded-full bg-[#86a88d]/20 blur-3xl" />

        <AppNav badge="Live Demo Ready" />

        <div className="relative grid flex-1 items-center gap-10 py-14 lg:grid-cols-[1.04fr_0.96fr]">
          <div>
            <p className="mb-4 inline-flex rounded-full border border-[#b7cabc] bg-white/70 px-4 py-2 text-sm font-black text-[#31533d] shadow-sm">
              Synthetic-data MVP for privacy-preserving preventive health AI
            </p>

            <h1 className="max-w-5xl text-6xl font-black leading-[0.9] tracking-[-0.075em] text-[#0f2519] md:text-8xl">
              Federated digital twins for disease-risk what-if simulation.
            </h1>

            <p className="mt-7 max-w-2xl text-lg leading-8 text-[#41594b]">
              TwinCausal turns multi-site time-series health data into patient
              digital twins, ranks likely disease risks, estimates lifestyle
              contributors, and simulates counterfactual lifestyle changes in a
              full-stack research console.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/simulations"
                className="rounded-full bg-[#173f2a] px-6 py-3 text-center font-black text-white shadow-xl shadow-[#173f2a]/20"
              >
                Launch Wow Demo
              </Link>
              <Link
                href="/federation"
                className="rounded-full border border-[#b7cabc] bg-white/75 px-6 py-3 text-center font-black text-[#173f2a]"
              >
                Show Behind The Scenes
              </Link>
            </div>

            <div className="mt-10 grid gap-3 sm:grid-cols-2">
              {demoPath.map((step, index) => (
                <div
                  key={step}
                  className="rounded-2xl border border-[#dce7df] bg-white/70 p-4 shadow-sm"
                >
                  <span className="text-xs font-black uppercase tracking-[0.18em] text-[#68806f]">
                    Step {index + 1}
                  </span>
                  <p className="mt-2 font-black text-[#173f2a]">{step}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-[2.25rem] border border-[#c8d8ce] bg-white/86 p-5 shadow-2xl shadow-[#173f2a]/12 backdrop-blur">
            <div className="rounded-[1.75rem] bg-[#10251b] p-5 text-white">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-bold text-[#a8c5b3]">
                    Digital Twin Snapshot
                  </p>
                  <h2 className="mt-1 text-2xl font-black">Patient site-a-p-0001</h2>
                </div>
                <span className="rounded-full bg-[#d8f36a] px-3 py-1 text-xs font-black uppercase tracking-[0.14em] text-[#10251b]">
                  Live Artifacts
                </span>
              </div>

              <div className="mt-6 grid gap-3">
                {riskPreview.map((item) => (
                  <div
                    key={item.name}
                    className="rounded-2xl border border-white/10 bg-white/8 p-4"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold">{item.name}</span>
                      <span className="text-xl font-black text-[#d8f36a]">
                        {item.risk}
                      </span>
                    </div>
                    <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10">
                      <div
                        className="h-full rounded-full bg-[#d8f36a]"
                        style={{ width: item.risk }}
                      />
                    </div>
                    <p className="mt-2 text-sm text-[#a8c5b3]">
                      Trend: {item.trend}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-5 grid gap-3 md:grid-cols-3">
              {[
                ["3", "Sites"],
                ["360", "Twins"],
                ["8", "Targets"],
              ].map(([value, label]) => (
                <div
                  key={label}
                  className="rounded-[1.5rem] border border-[#dce7df] bg-[#f8fbf8] p-5"
                >
                  <p className="text-3xl font-black text-[#173f2a]">{value}</p>
                  <p className="mt-1 text-sm font-bold text-[#68806f]">{label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
