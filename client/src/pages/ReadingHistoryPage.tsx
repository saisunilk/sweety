import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight, PlusCircle } from "lucide-react";
import { getApiErrorMessage } from "../api/client";
import { deleteReading, getReadings } from "../api/readings.api";
import {
  EmptyState,
  ErrorAlert,
  LoadingState,
} from "../components/FeedbackStates";
import { ReadingsTable } from "../components/ReadingsTable";
import type { PaginationMeta, Reading } from "../types";

const PAGE_LIMIT = 10;

export function ReadingHistoryPage() {
  const [page, setPage] = useState(1);
  const [readings, setReadings] = useState<Reading[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchReadings = useCallback(async (targetPage: number) => {
    setLoading(true);
    setError(null);
    try {
      const data = await getReadings(targetPage, PAGE_LIMIT);
      setReadings(data.readings);
      setPagination(data.pagination);
    } catch (err) {
      setError(getApiErrorMessage(err, "Failed to load reading history."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchReadings(page);
  }, [page, fetchReadings]);

  const handleDelete = async (id: string) => {
    await deleteReading(id);
    if (readings.length === 1 && page > 1) {
      setPage((prev) => prev - 1);
    } else {
      await fetchReadings(page);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Reading History
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            All recorded blood glucose entries, sorted newest first.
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

      {loading && <LoadingState message="Loading reading history..." />}

      {!loading && error && (
        <ErrorAlert message={error} onRetry={() => fetchReadings(page)} />
      )}

      {!loading && !error && readings.length === 0 && (
        <EmptyState
          title="No readings recorded yet"
          description="Your blood glucose log is empty. Add your first reading to start building your history."
        />
      )}

      {!loading && !error && readings.length > 0 && (
        <>
          <ReadingsTable readings={readings} onDelete={handleDelete} />

          {pagination && pagination.totalPages > 1 && (
            <div className="flex flex-col items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-5 py-3.5 text-sm sm:flex-row">
              <p className="text-slate-600">
                Page{" "}
                <span className="font-semibold text-slate-900">
                  {pagination.page}
                </span>{" "}
                of{" "}
                <span className="font-semibold text-slate-900">
                  {pagination.totalPages}
                </span>{" "}
                ({pagination.total} total{" "}
                {pagination.total === 1 ? "reading" : "readings"})
              </p>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={!pagination.hasPreviousPage}
                  onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft className="h-4 w-4" />
                  <span>Previous</span>
                </button>
                <button
                  type="button"
                  disabled={!pagination.hasNextPage}
                  onClick={() => setPage((prev) => prev + 1)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <span>Next</span>
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
