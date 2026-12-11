import type { ReactNode } from "react";
import {
  EmptyState,
  ErrorAlert,
  LoadingState,
} from "./FeedbackStates";
import { ReadingsTable } from "./ReadingsTable";
import { StatCards } from "./StatCards";
import type { Reading, ReportStatistics } from "../types";

interface RangeReportViewProps {
  title: string;
  subtitle: string;
  headerAction?: ReactNode;
  loading: boolean;
  loadingMessage: string;
  error: string | null;
  onRetry: () => void;
  statistics: ReportStatistics | null;
  readings: Reading[];
  emptyTitle: string;
  emptyDescription: string;
  onDelete: (id: string) => Promise<void>;
}

export function RangeReportView({
  title,
  subtitle,
  headerAction,
  loading,
  loadingMessage,
  error,
  onRetry,
  statistics,
  readings,
  emptyTitle,
  emptyDescription,
  onDelete,
}: RangeReportViewProps) {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            {title}
          </h1>
          <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
        </div>
        {headerAction}
      </div>

      {loading && <LoadingState message={loadingMessage} />}

      {!loading && error && <ErrorAlert message={error} onRetry={onRetry} />}

      {!loading && !error && statistics && (
        <>
          <StatCards statistics={statistics} />

          {readings.length === 0 ? (
            <EmptyState title={emptyTitle} description={emptyDescription} />
          ) : (
            <ReadingsTable readings={readings} onDelete={onDelete} />
          )}
        </>
      )}
    </div>
  );
}
