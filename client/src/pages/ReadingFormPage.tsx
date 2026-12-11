import { useEffect, useState, type FormEvent } from "react";
import {
  Link,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router-dom";
import { ArrowLeft, Loader2 } from "lucide-react";
import { getApiErrorMessage } from "../api/client";
import {
  createReading,
  getReadingById,
  updateReading,
} from "../api/readings.api";
import { ErrorAlert, LoadingState } from "../components/FeedbackStates";
import type { ReadingSlot } from "../types";
import { SLOT_OPTIONS, getTodayDateString } from "../utils/glucose";

const VALID_SLOTS = new Set<ReadingSlot>(SLOT_OPTIONS.map((o) => o.value));

export function ReadingFormPage() {
  const { id } = useParams<{ id: string }>();
  const isEditing = Boolean(id);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const initialDate = searchParams.get("date") || getTodayDateString();
  const slotParam = searchParams.get("slot") as ReadingSlot | null;
  const initialSlot: ReadingSlot =
    slotParam && VALID_SLOTS.has(slotParam) ? slotParam : "MORNING";

  const [date, setDate] = useState(initialDate);
  const [slot, setSlot] = useState<ReadingSlot>(initialSlot);
  const [value, setValue] = useState("");
  const [loadingInitial, setLoadingInitial] = useState(isEditing);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;

    let active = true;
    setLoadingInitial(true);
    setError(null);

    getReadingById(id)
      .then((reading) => {
        if (!active) return;
        setDate(reading.date);
        setSlot(reading.slot);
        setValue(String(reading.value));
      })
      .catch((err) => {
        if (!active) return;
        setError(getApiErrorMessage(err, "Unable to load reading details."));
      })
      .finally(() => {
        if (active) setLoadingInitial(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  const validateForm = (): string | null => {
    if (!date) {
      return "Date is required.";
    }
    if (date > getTodayDateString()) {
      return "Date cannot be in the future.";
    }
    if (!VALID_SLOTS.has(slot)) {
      return "Please select a valid reading slot.";
    }
    const trimmedValue = value.trim();
    if (!trimmedValue) {
      return "Please enter a glucose value.";
    }
    const numericValue = Number(trimmedValue);
    if (!Number.isInteger(numericValue) || numericValue < 40 || numericValue > 600) {
      return "Value must be between 40 and 600 mg/dl.";
    }
    return null;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    setSubmitting(true);
    try {
      const numericValue = Number(value);
      if (isEditing && id) {
        await updateReading(id, { date, slot, value: numericValue });
      } else {
        await createReading({ date, slot, value: numericValue });
      }
      navigate("/readings");
    } catch (err) {
      setError(
        getApiErrorMessage(
          err,
          isEditing ? "Failed to update reading." : "Failed to save reading."
        )
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingInitial) {
    return <LoadingState message="Loading reading..." />;
  }

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div>
        <Link
          to="/readings"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Reading History</span>
        </Link>
        <h1 className="mt-3 text-2xl font-semibold tracking-tight text-slate-900">
          {isEditing ? "Edit Blood Glucose Reading" : "Add Blood Glucose Reading"}
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Record one reading per slot each day (40 – 600 mg/dL).
        </p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-2xs">
        {error && (
          <div className="mb-5">
            <ErrorAlert message={error} />
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          <div>
            <label
              htmlFor="reading-date"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Date
            </label>
            <input
              id="reading-date"
              type="date"
              max={getTodayDateString()}
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20 focus:outline-none"
              required
            />
          </div>

          <div>
            <label
              htmlFor="reading-slot"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Reading Slot
            </label>
            <select
              id="reading-slot"
              value={slot}
              onChange={(e) => setSlot(e.target.value as ReadingSlot)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20 focus:outline-none"
            >
              {SLOT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="reading-value"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Blood Glucose (mg/dL)
            </label>
            <input
              id="reading-value"
              type="number"
              min={40}
              max={600}
              step={1}
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder="e.g. 105"
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20 focus:outline-none"
              required
            />
            <p className="mt-1.5 text-xs text-slate-500">
              Typical target range: 70 – 140 mg/dL. Allowed: 40 – 600 mg/dL.
            </p>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <Link
              to="/readings"
              className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-lg bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white shadow-2xs transition-colors hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>
                {submitting
                  ? "Saving..."
                  : isEditing
                  ? "Update Reading"
                  : "Save Reading"}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
