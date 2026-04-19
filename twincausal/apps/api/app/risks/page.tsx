import Link from "next/link";

const patientRisks = [
  {
    patientId: "site-a-p-0001",
    siteId: "site-a",
    risks: [
      { disease: "Hypertension", risk: 0.82 },
      { disease: "Type 2 Diabetes", risk: 0.71 },
      { disease: "Obesity", risk: 0.58 },
    ],
  },
  {
    patientId: "site-b-p-0038",
    siteId: "site-b",
    risks: [
      { disease: "Depression", risk: 0.76 },
      { disease: "Hypertension", risk: 0.61 },
      { disease: "Coronary Artery Disease", risk: 0.47 },
    ],
  },
  {
    patientId: "site-c-p-0084",
    siteId: "site-c",
    risks: [
      { disease: "Type 2 Diabetes", risk: 0.69 },
      { disease: "Liver Disease", risk: 0.51 },
      { disease: "Chronic Kidney Disease", risk: 0.46 },
    ],
  },
];

export default function RisksPage() {
  return (
    <main className="min-h-screen bg-[#eef4ef] px-6 py-8 text-[#10251b] md:px-10">
      <section className="mx-auto max-w-7xl">
        <nav className="flex items-center justify-between rounded-full border border-[#c8d8ce] bg-white/75 px-5 py-3 shadow-sm backdrop-blur">
          <Link href="/" className="text-lg font-bold tracking-tight">
            TwinCausal
          </Link>
          <div className="hidden items-center gap-6 text-sm font-medium text-[#486254] md:flex">
            <Link href="/dashboard">Dashboard</Link>
            <Link href="/projects">Projects</Link>
            <Link href="/federation">Federation</Link>
            <Link href="/risks">Disease Risks</Link>
          </div>
          <span className="rounded-full bg-[#173f2a] px-4 py-2 text-sm font-semibold text-white">
            Digital Twin
          </span>
        </nav>

        <header className="mt-12">
          <p className="text-sm font-bold uppercase tracking-[0.24em] text-[#68806f]">
            Disease Likelihood
          </p>
          <h1 className="mt-4 max-w-4xl text-5xl font-black tracking-[-0.05em] md:text-6xl">
            Ranked disease risks from digital twin snapshots.
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-[#41594b]">
            These prototype outputs summarize likely diseases from longitudinal
            vitals, labs, and lifestyle trends learned across synthetic
            federated sites.
          </p>
        </header>

        <section className="mt-10 grid gap-5">
          {patientRisks.map((patient) => (
            <article
              key={patient.patientId}
              className="rounded-[1.75rem] border border-[#dce7df] bg-white/80 p-6 shadow-sm"
            >
              <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
                <div>
                  <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#68806f]">
                    {patient.siteId}
                  </p>
                  <h2 className="mt-2 text-2xl font-black text-[#173f2a]">
                    {patient.patientId}
                  </h2>
                </div>
                <span className="rounded-full bg-[#e2f0df] px-4 py-2 text-sm font-bold text-[#173f2a]">
                  Top {patient.risks.length} risks
                </span>
              </div>

              <div className="mt-6 grid gap-3">
                {patient.risks.map((risk) => (
                  <div
                    key={risk.disease}
                    className="rounded-2xl bg-[#f8fbf8] p-4"
                  >
                    <div className="flex items-center justify-between gap-4">
                      <p className="font-bold text-[#173f2a]">{risk.disease}</p>
                      <p className="text-xl font-black text-[#173f2a]">
                        {Math.round(risk.risk * 100)}%
                      </p>
                    </div>
                    <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#dce7df]">
                      <div
                        className="h-full rounded-full bg-[#d8f36a]"
                        style={{ width: `${risk.risk * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </article>
          ))}
        </section>
      </section>
    </main>
  );
}
