import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CalendarDays, ChevronRight } from "lucide-react";
import { getApiErrorMessage } from "../api/client";
import { getMonthlyReportArchive } from "../api/reports.api";
import {
  EmptyState,
  ErrorAlert,
  LoadingState,
} from "../components/FeedbackStates";
import type { MonthlyArchiveItem } from "../types";
import { formatYearMonthLabel } from "../utils/glucose";

export function MonthlyReportsArchivePage() {
  const [months, setMonths] = useState<MonthlyArchiveItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadArchive = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getMonthlyReportArchive();
      setMonths(data);
    } catch (err) {
      setError(getApiErrorMessage(err, "Failed to load monthly reports."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadArchive();
  }, [loadArchive]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          Monthly Reports
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          View your health reports organized by month.
        </p>
      </div>

      {loading && <LoadingState message="Loading monthly reports..." />}

      {!loading && error && (
        <ErrorAlert message={error} onRetry={loadArchive} />
      )}

      {!loading && !error && months.length === 0 && (
        <EmptyState
          title="No monthly reports available"
          description="You haven't submitted any blood glucose readings yet. Log your first reading to generate daily and monthly reports."
        />
      )}

      {!loading && !error && months.length > 0 && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {months.map((item) => (
            <Link
              key={item.monthKey}
              to={`/monthly-reports/${item.year}/${item.month}`}
              className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-2xs transition-colors hover:border-teal-300 hover:bg-teal-50/20"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-teal-50 text-teal-600">
                    <CalendarDays className="h-5 w-5" />
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700 ring-1 ring-emerald-200">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    Available
                  </span>
                </div>

                <h2 className="mt-4 text-lg font-semibold text-slate-900 group-hover:text-teal-700">
                  {formatYearMonthLabel(item.year, item.month)}
                </h2>
                <p className="mt-1 text-sm font-medium text-slate-700">
                  {item.totalReports}{" "}
                  {item.totalReports === 1 ? "Report" : "Reports"}
                </p>
                <p className="mt-0.5 text-xs text-slate-500">
                  {item.totalReadings} glucose{" "}
                  {item.totalReadings === 1 ? "reading" : "readings"} recorded
                </p>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3 text-xs font-medium text-teal-600">
                <span>View daily reports</span>
                <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
