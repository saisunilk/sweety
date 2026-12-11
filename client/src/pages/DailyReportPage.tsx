import { useCallback, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { getApiErrorMessage } from "../api/client";
import { deleteReading } from "../api/readings.api";
import { getDailyReport } from "../api/reports.api";
import {
  EmptyState,
  ErrorAlert,
  LoadingState,
} from "../components/FeedbackStates";
import { ReadingsTable } from "../components/ReadingsTable";
import { StatCards } from "../components/StatCards";
import type { DailyReport } from "../types";
import {
  SLOT_LABELS,
  formatDisplayDate,
  getTodayDateString,
} from "../utils/glucose";

const DATE_PARAM_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export function DailyReportPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const dateParam = searchParams.get("date");
  const initialDate =
    dateParam && DATE_PARAM_REGEX.test(dateParam)
      ? dateParam
      : getTodayDateString();

  const [selectedDate, setSelectedDate] = useState(initialDate);
  const [report, setReport] = useState<DailyReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (dateParam && DATE_PARAM_REGEX.test(dateParam)) {
      setSelectedDate(dateParam);
    }
  }, [dateParam]);

  const handleDateChange = (nextDate: string) => {
    if (!nextDate) return;
    setSelectedDate(nextDate);
    setSearchParams({ date: nextDate });
  };

  const loadReport = useCallback(async (date: string) => {
    setLoading(true);
    setError(null);
    try {
      const data = await getDailyReport(date);
      setReport(data);
    } catch (err) {
      setError(getApiErrorMessage(err, "Failed to load daily report."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadReport(selectedDate);
  }, [selectedDate, loadReport]);

  const handleDelete = async (id: string) => {
    await deleteReading(id);
    await loadReport(selectedDate);
  };

  const today = getTodayDateString();
  const canQuickAdd = selectedDate <= today;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Daily Report
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Detailed summary for {formatDisplayDate(selectedDate)}.
          </p>
        </div>

        <div>
          <label
            htmlFor="daily-report-date"
            className="mb-1 block text-xs font-medium text-slate-500"
          >
            Select Date
          </label>
          <input
            id="daily-report-date"
            type="date"
            max={today}
            value={selectedDate}
            onChange={(e) => handleDateChange(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20 focus:outline-none"
          />
        </div>
      </div>

      {loading && <LoadingState message="Loading daily report..." />}

      {!loading && error && (
        <ErrorAlert message={error} onRetry={() => loadReport(selectedDate)} />
      )}

      {!loading && !error && report && (
        <>
          <StatCards statistics={report.statistics} />

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
            <h2 className="text-sm font-semibold text-slate-900">
              Available Reading Slots
            </h2>
            {report.availableSlots.length === 0 ? (
              <p className="mt-2 text-sm text-emerald-700">
                All 4 slots have been recorded for this date.
              </p>
            ) : (
              <div className="mt-3 flex flex-wrap gap-2">
                {report.availableSlots.map((slot) =>
                  canQuickAdd ? (
                    <Link
                      key={slot}
                      to={`/readings/new?date=${report.date}&slot=${slot}`}
                      className="rounded-full border border-teal-200 bg-teal-50 px-3 py-1 text-xs font-medium text-teal-700 transition-colors hover:bg-teal-100"
                    >
                      + {SLOT_LABELS[slot]}
                    </Link>
                  ) : (
                    <span
                      key={slot}
                      className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-600"
                    >
                      {SLOT_LABELS[slot]}
                    </span>
                  )
                )}
              </div>
            )}
          </div>

          {report.readings.length === 0 ? (
            <EmptyState
              title={`No readings for ${formatDisplayDate(report.date)}`}
              description="There are no blood glucose entries logged for this date yet."
              actionLabel="Log Reading for This Date"
              actionTo={
                canQuickAdd
                  ? `/readings/new?date=${report.date}`
                  : "/readings/new"
              }
            />
          ) : (
            <ReadingsTable readings={report.readings} onDelete={handleDelete} />
          )}
        </>
      )}
    </div>
  );
}
