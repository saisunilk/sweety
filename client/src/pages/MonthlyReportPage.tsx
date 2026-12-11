import { useCallback, useEffect, useState } from "react";
import { getApiErrorMessage } from "../api/client";
import { deleteReading } from "../api/readings.api";
import { getMonthToDateReport } from "../api/reports.api";
import { RangeReportView } from "../components/RangeReportView";
import type { MonthToDateReport } from "../types";
import {
  formatDisplayDate,
  getMonthStartDateString,
  getTodayDateString,
} from "../utils/glucose";

export function MonthlyReportPage() {
  const [startDate, setStartDate] = useState(getMonthStartDateString());
  const [endDate, setEndDate] = useState(getTodayDateString());
  const [report, setReport] = useState<MonthToDateReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadReport = useCallback(async (from: string, to: string) => {
    if (from > to) {
      setError("Start date cannot be after end date.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const data = await getMonthToDateReport(from, to);
      setReport(data);
    } catch (err) {
      setError(getApiErrorMessage(err, "Failed to load month-to-date report."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadReport(startDate, endDate);
  }, [startDate, endDate, loadReport]);

  const handleDelete = async (id: string) => {
    await deleteReading(id);
    await loadReport(startDate, endDate);
  };

  const subtitle = report
    ? `Covering ${formatDisplayDate(report.startDate)} – ${formatDisplayDate(
        report.endDate
      )}`
    : `Covering ${formatDisplayDate(startDate)} – ${formatDisplayDate(endDate)}`;

  const dateRangeControls = (
    <div className="flex flex-wrap items-end gap-3">
      <div>
        <label
          htmlFor="mtd-start-date"
          className="mb-1 block text-xs font-medium text-slate-500"
        >
          From
        </label>
        <input
          id="mtd-start-date"
          type="date"
          value={startDate}
          onChange={(e) => {
            if (e.target.value) setStartDate(e.target.value);
          }}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20 focus:outline-none"
        />
      </div>

      <div>
        <label
          htmlFor="mtd-end-date"
          className="mb-1 block text-xs font-medium text-slate-500"
        >
          To
        </label>
        <input
          id="mtd-end-date"
          type="date"
          value={endDate}
          onChange={(e) => {
            if (e.target.value) setEndDate(e.target.value);
          }}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20 focus:outline-none"
        />
      </div>
    </div>
  );

  return (
    <RangeReportView
      title="Month-to-Date Report"
      subtitle={subtitle}
      headerAction={dateRangeControls}
      loading={loading}
      loadingMessage="Loading month-to-date report..."
      error={error}
      onRetry={() => loadReport(startDate, endDate)}
      statistics={report?.statistics ?? null}
      readings={report?.readings ?? []}
      emptyTitle="No readings for this date range"
      emptyDescription="You haven't logged any blood glucose readings between the selected start and end dates."
      onDelete={handleDelete}
    />
  );
}
