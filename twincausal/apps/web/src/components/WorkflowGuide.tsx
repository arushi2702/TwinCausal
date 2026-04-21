import Link from "next/link";

type WorkflowStep = {
  label: string;
  title: string;
  description: string;
  href?: string;
};

type WorkflowGuideProps = {
  eyebrow?: string;
  title: string;
  description?: string;
  steps: WorkflowStep[];
};

export function WorkflowGuide({
  eyebrow = "How TwinCausal Works",
  title,
  description,
  steps,
}: WorkflowGuideProps) {
  return (
    <section className="rounded-[2rem] border border-[#d6dee8] bg-white/88 p-6 shadow-sm">
      <p className="text-sm font-black uppercase tracking-[0.2em] text-[#64748b]">
        {eyebrow}
      </p>
      <h2 className="mt-3 text-3xl font-black tracking-[-0.04em] text-[#162235]">
        {title}
      </h2>
      {description ? (
        <p className="mt-3 max-w-3xl text-sm leading-7 text-[#475569]">
          {description}
        </p>
      ) : null}

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        {steps.map((step) => {
          const content = (
            <article className="rounded-[1.4rem] bg-[#f8fafc] p-5 transition hover:bg-[#eef3f9]">
              <p className="text-xs font-black uppercase tracking-[0.18em] text-[#64748b]">
                {step.label}
              </p>
              <h3 className="mt-2 text-xl font-black text-[#162235]">
                {step.title}
              </h3>
              <p className="mt-2 text-sm leading-6 text-[#475569]">
                {step.description}
              </p>
            </article>
          );

          return step.href ? (
            <Link key={step.label} href={step.href}>
              {content}
            </Link>
          ) : (
            <div key={step.label}>{content}</div>
          );
        })}
      </div>
    </section>
  );
}
