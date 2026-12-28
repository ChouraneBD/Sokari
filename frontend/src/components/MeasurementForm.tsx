"use client";

import { useState, type FormEvent } from "react";

import { ApiError, createMeasurement } from "@/lib/api";

type MeasurementFormProps = {
  onSaved: () => Promise<void> | void;
};

export function MeasurementForm({ onSaved }: MeasurementFormProps) {
  const [value, setValue] = useState("");
  const [measuredAt, setMeasuredAt] = useState("");
  const [note, setNote] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaved(false);
    const errors = validate(value, measuredAt, note);
    setFieldErrors(errors);
    setFormError(null);
    if (Object.keys(errors).length > 0) return;

    setSubmitting(true);
    try {
      await createMeasurement({
        valueMgDl: Number(value),
        source: "MANUAL",
        ...(note.trim() ? { note: note.trim() } : {}),
        ...(measuredAt ? { measuredAt: new Date(measuredAt).toISOString() } : {}),
      });
      setValue("");
      setMeasuredAt("");
      setNote("");
      setSaved(true);
      await onSaved();
    } catch (error) {
      if (error instanceof ApiError) {
        setFieldErrors(error.fieldErrors);
        setFormError(Object.keys(error.fieldErrors).length > 0 ? null : error.message);
      } else {
        setFormError("Could not save the measurement.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section id="log" className="scroll-mt-6 rounded-[32px] bg-card p-5 shadow-card sm:p-6">
      <h2 className="text-2xl font-extrabold">Add a reading</h2>
      <p className="mt-1 text-sm font-semibold text-mute">Manual entries are stored by the backend in PostgreSQL.</p>
      <form className="mt-5 space-y-4" onSubmit={handleSubmit} noValidate>
        <label className="block text-sm font-extrabold">
          Glucose (mg/dL)
          <input
            id="glucose-value"
            inputMode="decimal"
            value={value}
            onChange={(event) => {
              setValue(event.target.value);
              setSaved(false);
            }}
            className={fieldClass}
            placeholder="118.0"
            aria-invalid={Boolean(fieldErrors.valueMgDl)}
          />
          {fieldErrors.valueMgDl && <span className="mt-1 block font-semibold text-coral-deep">{fieldErrors.valueMgDl}</span>}
        </label>
        <label className="block text-sm font-extrabold">
          Measured at
          <input
            type="datetime-local"
            value={measuredAt}
            onChange={(event) => {
              setMeasuredAt(event.target.value);
              setSaved(false);
            }}
            className={fieldClass}
            aria-invalid={Boolean(fieldErrors.measuredAt)}
          />
          <span className="mt-1 block font-semibold text-mute">Leave blank to use the current time.</span>
          {fieldErrors.measuredAt && <span className="mt-1 block font-semibold text-coral-deep">{fieldErrors.measuredAt}</span>}
        </label>
        <label className="block text-sm font-extrabold">
          Note
          <textarea
            value={note}
            onChange={(event) => {
              setNote(event.target.value);
              setSaved(false);
            }}
            maxLength={280}
            rows={3}
            className={`${fieldClass} resize-none`}
            placeholder="Optional"
          />
          {fieldErrors.note && <span className="mt-1 block font-semibold text-coral-deep">{fieldErrors.note}</span>}
        </label>
        {formError && <p className="text-sm font-semibold text-coral-deep">{formError}</p>}
        {saved && <p className="text-sm font-bold text-leaf-deep">Measurement saved.</p>}
        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-full bg-coral px-4 py-3 text-sm font-extrabold text-white transition duration-200 hover:bg-coral-deep disabled:translate-y-0 disabled:opacity-60"
        >
          {submitting ? "Saving…" : "Save measurement"}
        </button>
      </form>
    </section>
  );
}

const fieldClass =
  "mt-2 w-full rounded-[18px] border border-transparent bg-mint-2 px-4 py-3 text-sm font-semibold text-ink outline-none transition duration-200 placeholder:font-semibold placeholder:text-mute/70 focus:border-leaf-deep focus:bg-white";

function validate(value: string, measuredAt: string, note: string): Record<string, string> {
  const errors: Record<string, string> = {};
  const trimmed = value.trim();
  if (!trimmed) {
    errors.valueMgDl = "Enter a glucose value.";
  } else if (!/^\d{1,3}(\.\d)?$/.test(trimmed)) {
    errors.valueMgDl = "Use a number from 20.0 to 600.0 with at most one decimal place.";
  } else {
    const parsed = Number(trimmed);
    if (parsed < 20 || parsed > 600) {
      errors.valueMgDl = "Value must be between 20.0 and 600.0 mg/dL.";
    }
  }

  if (measuredAt && Number.isNaN(new Date(measuredAt).getTime())) {
    errors.measuredAt = "Enter a valid date and time.";
  }
  if (note.trim().length > 280) {
    errors.note = "Note must be at most 280 characters.";
  }
  return errors;
}
