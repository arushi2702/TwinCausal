type SectionHeaderProps = {
  eyebrow: string;
  title: string;
  description?: string;
};

export function SectionHeader({
  eyebrow,
  title,
  description,
}: SectionHeaderProps) {
  return (
    <div>
      <p className="text-sm font-black uppercase tracking-[0.24em] text-[#64748b]">
        {eyebrow}
      </p>
      <h1 className="mt-4 max-w-5xl text-5xl font-black tracking-[-0.06em] text-[#162235] md:text-7xl">
        {title}
      </h1>
      {description ? (
        <p className="mt-5 max-w-3xl text-lg leading-8 text-[#475569]">
          {description}
        </p>
      ) : null}
    </div>
  );
}
