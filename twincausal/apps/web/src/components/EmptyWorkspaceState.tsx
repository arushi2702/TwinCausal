import Link from "next/link";

type EmptyWorkspaceStateProps = {
  title: string;
  description: string;
  bullets: string[];
  primaryHref?: string;
  primaryLabel?: string;
  secondaryHref?: string;
  secondaryLabel?: string;
};

export function EmptyWorkspaceState({
  title,
  description,
  bullets,
  primaryHref,
  primaryLabel,
  secondaryHref,
  secondaryLabel,
}: EmptyWorkspaceStateProps) {
  return (
    <section className="rounded-[2rem] border border-[#d6dee8] bg-white/90 p-6 shadow-sm">
      <div className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
        <div>
          <p className="text-sm font-black uppercase tracking-[0.2em] text-[#64748b]">
            Workspace Context
          </p>
          <h2 className="mt-3 text-3xl font-black tracking-[-0.04em] text-[#162235]">
            {title}
          </h2>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-[#475569]">
            {description}
          </p>

          {(primaryHref && primaryLabel) || (secondaryHref && secondaryLabel) ? (
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              {primaryHref && primaryLabel ? (
                <Link
                  href={primaryHref}
                  className="rounded-full bg-[#24364f] px-5 py-3 text-center text-sm font-black text-white"
                >
                  {primaryLabel}
                </Link>
              ) : null}
              {secondaryHref && secondaryLabel ? (
                <Link
                  href={secondaryHref}
                  className="rounded-full border border-[#d6dee8] bg-white px-5 py-3 text-center text-sm font-black text-[#24364f]"
                >
                  {secondaryLabel}
                </Link>
              ) : null}
            </div>
          ) : null}
        </div>

        <aside className="rounded-[1.5rem] bg-[#f8fafc] p-5">
          <p className="text-sm font-black uppercase tracking-[0.18em] text-[#64748b]">
            When data is available, this page will show
          </p>
          <div className="mt-4 grid gap-3">
            {bullets.map((bullet) => (
              <div key={bullet} className="rounded-2xl bg-white p-4">
                <p className="text-sm font-bold leading-6 text-[#24364f]">
                  {bullet}
                </p>
              </div>
            ))}
          </div>
        </aside>
      </div>
    </section>
  );
}
