import { Activity, ArrowDown, ArrowUp, Hash } from "lucide-react";
import type { ReportStatistics } from "../types";

interface StatCardsProps {
  statistics: ReportStatistics;
}

export function StatCards({ statistics }: StatCardsProps) {
  const cards = [
    {
      label: "Average Glucose",
      value: statistics.average !== null ? `${statistics.average}` : "--",
      unit: statistics.average !== null ? "mg/dL" : "",
      icon: Activity,
      accent: "bg-teal-50 text-teal-600",
    },
    {
      label: "Highest Reading",
      value: statistics.highest !== null ? `${statistics.highest}` : "--",
      unit: statistics.highest !== null ? "mg/dL" : "",
      icon: ArrowUp,
      accent: "bg-amber-50 text-amber-600",
    },
    {
      label: "Lowest Reading",
      value: statistics.lowest !== null ? `${statistics.lowest}` : "--",
      unit: statistics.lowest !== null ? "mg/dL" : "",
      icon: ArrowDown,
      accent: "bg-sky-50 text-sky-600",
    },
    {
      label: "Total Readings",
      value: `${statistics.count}`,
      unit: statistics.count === 1 ? "entry" : "entries",
      icon: Hash,
      accent: "bg-slate-100 text-slate-600",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map(({ label, value, unit, icon: Icon, accent }) => (
        <div
          key={label}
          className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs"
        >
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">{label}</p>
            <div className={`rounded-lg p-2 ${accent}`}>
              <Icon className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-1.5">
            <span className="text-2xl font-semibold tracking-tight text-slate-900">
              {value}
            </span>
            {unit && <span className="text-xs font-medium text-slate-500">{unit}</span>}
          </div>
        </div>
      ))}
    </div>
  );
}
