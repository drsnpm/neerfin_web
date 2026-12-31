import type { LucideIcon } from "lucide-react";

interface DashboardMetricCardProps {
  label: string;
  value: number | null;
  description: string;
  icon: LucideIcon;
  color: "emerald" | "amber" | "blue" | "violet";
}

const colorClasses = {
  emerald: "bg-emerald-50 text-emerald-700",
  amber: "bg-amber-50 text-amber-700",
  blue: "bg-blue-50 text-blue-700",
  violet: "bg-violet-50 text-violet-700",
};

export default function DashboardMetricCard({
  label,
  value,
  description,
  icon: Icon,
  color,
}: DashboardMetricCardProps) {
  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-slate-500">{label}</p>
          <p className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
            {value === null ? "—" : value.toLocaleString("en-IN")}
          </p>
          <p className="mt-2 text-xs text-slate-500">{description}</p>
        </div>
        <span className={`rounded-xl p-3 ${colorClasses[color]}`}>
          <Icon size={21} aria-hidden="true" />
        </span>
      </div>
    </article>
  );
}
