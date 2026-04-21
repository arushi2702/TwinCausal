"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type AppNavProps = {
  badge?: string;
};

const navItems = [
  { href: "/", label: "Summary" },
  { href: "/risks", label: "Cohort Explorer" },
  { href: "/dashboard", label: "Study Design" },
  { href: "/causes", label: "Findings" },
  { href: "/federation", label: "Network" },
  { href: "/simulations", label: "Planning" },
  { href: "/model-card", label: "Evaluation" },
];

export function AppNav({ badge = "Research Console" }: AppNavProps) {
  const pathname = usePathname();

  return (
    <nav className="sticky top-4 z-20 rounded-[2rem] border border-[#d6dee8] bg-white/92 px-4 py-4 shadow-lg shadow-[#24364f]/8 backdrop-blur-xl">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <Link href="/" className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-full bg-[#1f3047] text-sm font-black text-[#dbe7f5]">
            TC
          </span>
          <span>
            <span className="block text-lg font-black tracking-[-0.04em]">
              TwinCausal
            </span>
            <span className="block text-xs font-semibold uppercase tracking-[0.18em] text-[#64748b]">
              Federated health research
            </span>
          </span>
        </Link>

        <div className="flex flex-wrap gap-2 text-sm font-bold text-[#475569]">
          {navItems.map((item) => {
            const active =
              pathname === item.href || pathname.startsWith(`${item.href}/`);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-full px-4 py-2 transition ${
                  active
                    ? "bg-[#24364f] text-white shadow-md shadow-[#24364f]/15"
                    : "bg-[#f3f6fb] text-[#475569] hover:bg-[#e5ecf6] hover:text-[#162235]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </div>

        <span className="self-start rounded-full bg-[#24364f] px-4 py-2 text-xs font-black uppercase tracking-[0.16em] text-white">
          {badge}
        </span>
      </div>
    </nav>
  );
}
