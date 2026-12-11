import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, CalendarDays, Clock, ExternalLink } from "lucide-react";
import { getApiErrorMessage } from "../api/client";
import { getMonthlyReportByYearMonth } from "../api/reports.api";
import {
  EmptyState,
  ErrorAlert,
  LoadingState,
} from "../components/FeedbackStates";
import { StatCards } from "../components/StatCards";
import type { MonthlyDetailReport } from "../types";
import {
  SLOT_LABELS,
  formatDisplayDate,
  formatDisplayTime,
  formatYearMonthLabel,
  getGlucoseStatus,
} from "../utils/glucose";

export function MonthlyReportDetailPage() {
  const { year, month } = useParams<{ year: string; month: string }>();
  const parsedYear = Number(year);
  const parsedMonth = Number(month);
  const isValidParams =
    Number.isInteger(parsedYear) &&
    parsedYear >= 2000 &&
    parsedYear <= 2100 &&
    Number.isInteger(parsedMonth) &&
    parsedMonth >= 1 &&
    parsedMonth <= 12;

  const [report, setReport] = useState<MonthlyDetailReport | null>(null);
  const [loading, setLoading] = useState(isValidParams);
  const [error, setError] = useState<string | null>(
    isValidParams ? null : "Invalid month or year in URL."
  );

  const loadMonthReport = useCallback(async () => {
    if (!isValidParams) return;

    setLoading(true);
    setError(null);
    try {
      const data = await getMonthlyReportByYearMonth(parsedYear, parsedMonth);
      setReport(data);
    } catch (err) {
      setError(
        getApiErrorMessage(err, "Failed to load reports for the selected month.")
      );
    } finally {
      setLoading(false);
    }
  }, [isValidParams, parsedYear, parsedMonth]);

  useEffect(() => {
    void loadMonthReport();
  }, [loadMonthReport]);

  const headingLabel = isValidParams
    ? formatYearMonthLabel(parsedYear, parsedMonth)
    : "Monthly Report";

  return (
    <div className="space-y-6">
      <div>
        <Link
          to="/monthly-reports"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Monthly Reports</span>
        </Link>

        <h1 className="mt-3 text-2xl font-semibold tracking-tight text-slate-900">
          {headingLabel}
        </h1>
        {report && (
          <p className="mt-1 text-sm text-slate-500">
            {report.totalReports}{" "}
            {report.totalReports === 1 ? "daily report" : "daily reports"} ·{" "}
            {report.totalReadings}{" "}
            {report.totalReadings === 1 ? "reading" : "readings"} (
            {formatDisplayDate(report.startDate)} –{" "}
            {formatDisplayDate(report.endDate)})
          </p>
        )}
      </div>

      {loading && <LoadingState message="Loading month-wise daily reports..." />}

      {!loading && error && (
        <ErrorAlert
          message={error}
          onRetry={isValidParams ? loadMonthReport : undefined}
        />
      )}

      {!loading && !error && report && (
        <>
          <StatCards statistics={report.statistics} />

          {report.dailyReports.length === 0 ? (
            <EmptyState
              title={`No reports for ${headingLabel}`}
              description="There are no submitted blood glucose readings for this month."
              actionLabel="Back to Monthly Reports"
              actionTo="/monthly-reports"
            />
          ) : (
            <div className="space-y-4">
              {report.dailyReports.map((day) => (
                <section
                  key={day.date}
                  className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xs"
                >
                  <div className="flex flex-col gap-3 border-b border-slate-100 bg-slate-50/70 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-2.5">
                        <CalendarDays className="h-4 w-4 text-teal-600" />
                        <h2 className="text-base font-semibold text-slate-900">
                          {formatDisplayDate(day.date)}
                        </h2>
                        <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                          <Clock className="h-3.5 w-3.5" />
                          Logged {formatDisplayTime(day.lastUpdatedAt)}
                        </span>
                      </div>

                      <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600">
                        <span>
                          Readings:{" "}
                          <strong className="text-slate-900">
                            {day.statistics.count}
                          </strong>
                        </span>
                        <span>
                          Avg:{" "}
                          <strong className="text-slate-900">
                            {day.statistics.average ?? "--"} mg/dL
                          </strong>
                        </span>
                        <span>
                          Low:{" "}
                          <strong className="text-slate-900">
                            {day.statistics.lowest ?? "--"} mg/dL
                          </strong>
                        </span>
                        <span>
                          High:{" "}
                          <strong className="text-slate-900">
                            {day.statistics.highest ?? "--"} mg/dL
                          </strong>
                        </span>
                      </div>
                    </div>

                    <Link
                      to={`/reports/daily?date=${day.date}`}
                      className="inline-flex items-center gap-1.5 self-start rounded-lg border border-teal-200 bg-white px-3 py-1.5 text-xs font-semibold text-teal-700 transition-colors hover:bg-teal-50 sm:self-auto"
                    >
                      <span>View Daily Report</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </Link>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-left text-sm">
                      <thead>
                        <tr className="border-b border-slate-100 text-xs font-semibold uppercase tracking-wide text-slate-400">
                          <th className="px-5 py-2.5">Meal / Slot</th>
                          <th className="px-5 py-2.5">Recorded Time</th>
                          <th className="px-5 py-2.5">Glucose</th>
                          <th className="px-5 py-2.5">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {day.readings.map((reading) => {
                          const status = getGlucoseStatus(reading.value);
                          return (
                            <tr key={reading.id}>
                              <td className="whitespace-nowrap px-5 py-3 font-medium text-slate-800">
                                {SLOT_LABELS[reading.slot]}
                              </td>
                              <td className="whitespace-nowrap px-5 py-3 text-slate-500">
                                {formatDisplayTime(reading.createdAt)}
                              </td>
                              <td className="whitespace-nowrap px-5 py-3 font-semibold text-slate-900">
                                {reading.value}{" "}
                                <span className="text-xs font-normal text-slate-500">
                                  mg/dL
                                </span>
                              </td>
                              <td className="whitespace-nowrap px-5 py-3">
                                <span
                                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${status.badgeClass}`}
                                >
                                  <span
                                    className={`h-1.5 w-1.5 rounded-full ${status.dotClass}`}
                                  />
                                  {status.label}
                                </span>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </section>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
