"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { twMerge } from "tailwind-merge";

const navigationItems = [
  { href: "/", label: "Dashboard" },
  { href: "/workouts", label: "Workouts" },
  { href: "/nutrition", label: "Nutrition" },
  { href: "/progress", label: "Progress" },
  { href: "/planner", label: "Planner" },
];

export function Navigation() {
  const pathname = usePathname();

  return (
    <nav className="sticky top-0 z-40 bg-white/80 backdrop-blur-md shadow-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <div className="flex items-center gap-2 text-lg font-semibold tracking-tight text-slate-900">
          <span className="rounded-full border border-slate-200 bg-white px-2 py-1 text-xs font-bold uppercase tracking-widest">
            DFF
          </span>
          Daily Flow Fitness
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {navigationItems.map((item) => {
            const isActive = item.href === "/"
              ? pathname === item.href
              : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={twMerge(
                  "flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-all",
                  "border border-transparent bg-slate-100 text-slate-600 hover:bg-slate-200",
                  isActive && "border-slate-900/20 bg-slate-900 text-white shadow"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
