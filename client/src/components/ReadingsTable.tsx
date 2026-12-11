import { useState } from "react";
import { Link } from "react-router-dom";
import { Pencil, Trash2 } from "lucide-react";
import type { Reading } from "../types";
import {
  SLOT_LABELS,
  formatDisplayDate,
  getGlucoseStatus,
} from "../utils/glucose";

interface ReadingsTableProps {
  readings: Reading[];
  onDelete?: (id: string) => Promise<void>;
  showActions?: boolean;
}

export function ReadingsTable({
  readings,
  onDelete,
  showActions = true,
}: ReadingsTableProps) {
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleConfirmDelete = async (id: string) => {
    if (!onDelete) return;
    setDeletingId(id);
    try {
      await onDelete(id);
    } finally {
      setDeletingId(null);
      setConfirmDeleteId(null);
    }
  };

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xs">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
              <th className="px-5 py-3.5">Date</th>
              <th className="px-5 py-3.5">Reading Slot</th>
              <th className="px-5 py-3.5">Glucose</th>
              <th className="px-5 py-3.5">Status</th>
              {showActions && <th className="px-5 py-3.5 text-right">Actions</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {readings.map((reading) => {
              const status = getGlucoseStatus(reading.value);
              const isConfirming = confirmDeleteId === reading.id;
              const isDeleting = deletingId === reading.id;

              return (
                <tr
                  key={reading.id}
                  className="transition-colors hover:bg-slate-50/70"
                >
                  <td className="whitespace-nowrap px-5 py-3.5 font-medium text-slate-900">
                    {formatDisplayDate(reading.date)}
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5 text-slate-600">
                    {SLOT_LABELS[reading.slot]}
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5 font-semibold text-slate-900">
                    {reading.value}{" "}
                    <span className="text-xs font-normal text-slate-500">
                      mg/dL
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${status.badgeClass}`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${status.dotClass}`}
                      />
                      {status.label}
                    </span>
                  </td>
                  {showActions && (
                    <td className="whitespace-nowrap px-5 py-3.5 text-right">
                      {isConfirming ? (
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            disabled={isDeleting}
                            onClick={() => handleConfirmDelete(reading.id)}
                            className="rounded-md bg-rose-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-rose-700 disabled:opacity-50"
                          >
                            {isDeleting ? "Deleting..." : "Confirm"}
                          </button>
                          <button
                            type="button"
                            disabled={isDeleting}
                            onClick={() => setConfirmDeleteId(null)}
                            className="rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <div className="inline-flex items-center gap-1">
                          <Link
                            to={`/readings/${reading.id}/edit`}
                            className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-teal-700"
                            title="Edit reading"
                          >
                            <Pencil className="h-4 w-4" />
                          </Link>
                          {onDelete && (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(reading.id)}
                              className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-rose-50 hover:text-rose-600"
                              title="Delete reading"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      )}
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
