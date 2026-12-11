import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CalendarDays, PlusCircle } from "lucide-react";
import { getApiErrorMessage } from "../api/client";
import { deleteReading, getReadings } from "../api/readings.api";
import { getDailyReport, getMonthToDateReport } from "../api/reports.api";
import {
  EmptyState,
  ErrorAlert,
  LoadingState,
} from "../components/FeedbackStates";
import { ReadingsTable } from "../components/ReadingsTable";
import { StatCards } from "../components/StatCards";
import { useAuth } from "../context/AuthContext";
import type { DailyReport, MonthToDateReport, Reading } from "../types";
import { SLOT_LABELS, formatDisplayDate } from "../utils/glucose";

export function DashboardPage() {
  const { user } = useAuth();
  const [mtdReport, setMtdReport] = useState<MonthToDateReport | null>(null);
  const [todayReport, setTodayReport] = useState<DailyReport | null>(null);
  const [recentReadings, setRecentReadings] = useState<Reading[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [mtd, today, recent] = await Promise.all([
        getMonthToDateReport(),
        getDailyReport(),
        getReadings(1, 5),
      ]);
      setMtdReport(mtd);
      setTodayReport(today);
      setRecentReadings(recent.readings);
    } catch (err) {
      setError(getApiErrorMessage(err, "Failed to load dashboard data."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  const handleDelete = async (id: string) => {
    await deleteReading(id);
    await loadDashboard();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Hello, {user?.name ?? "there"}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Month-to-date glucose overview
            {mtdReport
              ? ` (${formatDisplayDate(mtdReport.startDate)} – ${formatDisplayDate(
                  mtdReport.endDate
                )})`
              : ""}
          </p>
        </div>

        <Link
          to="/readings/new"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white shadow-2xs transition-colors hover:bg-teal-700"
        >
          <PlusCircle className="h-4 w-4" />
          <span>Add Reading</span>
        </Link>
      </div>

      {loading && <LoadingState message="Loading your glucose dashboard..." />}

      {!loading && error && <ErrorAlert message={error} onRetry={loadDashboard} />}

      {!loading && !error && mtdReport && todayReport && (
        <>
          <StatCards statistics={mtdReport.statistics} />

          {/* Today's progress & available slots */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2">
                <CalendarDays className="h-4 w-4 text-teal-600" />
                <h2 className="text-sm font-semibold text-slate-900">
                  Today&apos;s Check-ins ({formatDisplayDate(todayReport.date)})
                </h2>
              </div>
              <Link
                to="/reports/daily"
                className="text-xs font-medium text-teal-600 hover:text-teal-700"
              >
                View full daily report →
              </Link>
            </div>

            {todayReport.availableSlots.length === 0 ? (
              <p className="mt-3 text-sm text-emerald-700">
                All 4 daily reading slots have been logged for today.
              </p>
            ) : (
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <span className="text-xs text-slate-500">Remaining slots:</span>
                {todayReport.availableSlots.map((slot) => (
                  <Link
                    key={slot}
                    to={`/readings/new?date=${todayReport.date}&slot=${slot}`}
                    className="rounded-full border border-teal-200 bg-teal-50 px-3 py-1 text-xs font-medium text-teal-700 transition-colors hover:bg-teal-100"
                  >
                    + {SLOT_LABELS[slot]}
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-900">
                Recent Readings
              </h2>
              {recentReadings.length > 0 && (
                <Link
                  to="/readings"
                  className="text-sm font-medium text-teal-600 hover:text-teal-700"
                >
                  View all history →
                </Link>
              )}
            </div>

            {recentReadings.length === 0 ? (
              <EmptyState
                title="No glucose readings yet"
                description="Log your first blood glucose reading to start seeing daily averages, trends, and monthly reports."
              />
            ) : (
              <ReadingsTable
                readings={recentReadings}
                onDelete={handleDelete}
              />
            )}
          </div>
        </>
      )}
    </div>
  );
}
