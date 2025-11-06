interface SummaryCardProps {
  title: string;
  value: string;
  hint?: string;
  accent?: "sky" | "emerald" | "violet" | "amber" | "rose";
}

const accentStyles: Record<NonNullable<SummaryCardProps["accent"]>, string> = {
  sky: "from-sky-100/70 via-white to-white border-sky-200",
  emerald: "from-emerald-100/70 via-white to-white border-emerald-200",
  violet: "from-violet-100/70 via-white to-white border-violet-200",
  amber: "from-amber-100/70 via-white to-white border-amber-200",
  rose: "from-rose-100/70 via-white to-white border-rose-200",
};

export function SummaryCard({ title, value, hint, accent = "sky" }: SummaryCardProps) {
  return (
    <div
      className={`flex flex-col gap-2 rounded-3xl border bg-gradient-to-br p-6 shadow-sm ${accentStyles[accent]}`}
    >
      <span className="text-sm font-medium uppercase tracking-wide text-slate-500">
        {title}
      </span>
      <span className="text-3xl font-semibold text-slate-900">{value}</span>
      {hint ? <span className="text-sm text-slate-500">{hint}</span> : null}
    </div>
  );
}
