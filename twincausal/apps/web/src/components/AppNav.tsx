import Link from "next/link";

type AppNavProps = {
  badge?: string;
};

const navItems = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/federation", label: "Federation" },
  { href: "/risks", label: "Disease Risks" },
  { href: "/causes", label: "Lifestyle Causes" },
  { href: "/simulations", label: "Simulations" },
  { href: "/model-card", label: "Model Card" },
];

export function AppNav({ badge = "Research Console" }: AppNavProps) {
  return (
    <nav className="sticky top-4 z-20 flex items-center justify-between rounded-full border border-[#c8d8ce] bg-white/82 px-5 py-3 shadow-lg shadow-[#173f2a]/8 backdrop-blur-xl">
      <Link href="/" className="flex items-center gap-3">
        <span className="grid h-9 w-9 place-items-center rounded-full bg-[#10251b] text-sm font-black text-[#d8f36a]">
          TC
        </span>
        <span>
          <span className="block text-lg font-black tracking-[-0.04em]">
            TwinCausal
          </span>
          <span className="hidden text-xs font-semibold uppercase tracking-[0.18em] text-[#68806f] sm:block">
            Federated health AI
          </span>
        </span>
      </Link>

      <div className="hidden items-center gap-5 text-sm font-bold text-[#486254] lg:flex">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="transition hover:text-[#10251b]"
          >
            {item.label}
          </Link>
        ))}
      </div>

      <span className="rounded-full bg-[#173f2a] px-4 py-2 text-xs font-black uppercase tracking-[0.16em] text-white">
        {badge}
      </span>
    </nav>
  );
}
