'use client';

import React, { useState } from 'react';
import { createMeasurement } from '@/lib/api';

interface ManualEntryFormProps {
  onSuccess: () => void;
}

export function ManualEntryForm({ onSuccess }: ManualEntryFormProps) {
  const [value, setValue] = useState('');
  const [note, setNote] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    const val = parseFloat(value);
    if (isNaN(val) || val < 20 || val > 600) {
      setError('Please enter a value between 20 and 600 mg/dL');
      return;
    }

    // Check decimal places
    const decimalPlaces = (value.split('.')[1] || '').length;
    if (decimalPlaces > 1) {
      setError('Value must have at most one decimal place');
      return;
    }

    setIsSubmitting(true);
    try {
      await createMeasurement({
        valueMgDl: val,
        source: 'MANUAL',
        note: note.trim() || undefined,
      });
      setSuccess(true);
      setValue('');
      setNote('');
      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save measurement');
    } finally {
      setIsSubmitting(false);
    }
  };

  const getValueColor = (val: string) => {
    const num = parseFloat(val);
    if (isNaN(num)) return '#666';
    if (num < 70) return '#3b82f6';
    if (num > 180) return '#ef4444';
    return '#22c55e';
  };

  return (
    <div
      style={{
        background: 'linear-gradient(135deg, rgba(255,255,255,0.03) 0%, rgba(255,255,255,0.01) 100%)',
        border: '1px solid rgba(255,255,255,0.08)',
        borderRadius: '20px',
        padding: '32px',
        backdropFilter: 'blur(20px)',
      }}
    >
      <h2 style={{ fontSize: '20px', fontWeight: '600', color: '#fff', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '10px' }}>
        <span style={{ width: '40px', height: '40px', borderRadius: '12px', background: 'linear-gradient(135deg, #22c55e, #16a34a)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px' }}>➕</span>
        Add Manual Reading
      </h2>

      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: '20px' }}>
          <label
            htmlFor="glucose-value"
            style={{ display: 'block', fontSize: '13px', fontWeight: 500, color: '#aaa', marginBottom: '8px' }}
          >
            Glucose Value (mg/dL)
          </label>
          <input
            id="glucose-value"
            type="number"
            step="0.1"
            min="20"
            max="600"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onBlur={(e) => {
              const val = parseFloat(e.target.value);
              if (!isNaN(val)) {
                setValue(val.toFixed(1));
              }
            }}
            style={{
              width: '100%',
              padding: '16px 20px',
              fontSize: '28px',
              fontWeight: '600',
              color: getValueColor(value),
              background: 'rgba(0,0,0,0.3)',
              border: `2px solid ${getValueColor(value)}40`,
              borderRadius: '14px',
              outline: 'none',
              transition: 'all 0.2s',
              textAlign: 'center',
              fontFamily: 'inherit',
              boxSizing: 'border-box',
            }}
            placeholder="118.0"
            disabled={isSubmitting}
          />
          <div style={{ marginTop: '8px', fontSize: '12px', color: '#666' }}>
            Range: 20.0 - 600.0 mg/dL (max 1 decimal place)
          </div>
        </div>

        <div style={{ marginBottom: '20px' }}>
          <label
            htmlFor="note"
            style={{ display: 'block', fontSize: '13px', fontWeight: 500, color: '#aaa', marginBottom: '8px' }}
          >
            Note (optional)
          </label>
          <textarea
            id="note"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            maxLength={280}
            rows={3}
            style={{
              width: '100%',
              padding: '14px 16px',
              fontSize: '14px',
              color: '#fff',
              background: 'rgba(0,0,0,0.3)',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: '12px',
              outline: 'none',
              resize: 'vertical',
              fontFamily: 'inherit',
              boxSizing: 'border-box',
              transition: 'border-color 0.2s',
            }}
            placeholder="e.g., Before breakfast, After exercise..."
            disabled={isSubmitting}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '8px', fontSize: '11px', color: '#666' }}>
            <span>Max 280 characters</span>
            <span>{note.length}/280</span>
          </div>
        </div>

        {error && (
          <div
            style={{
              padding: '12px 16px',
              background: 'rgba(239, 68, 68, 0.15)',
              border: '1px solid rgba(239, 68, 68, 0.3)',
              borderRadius: '10px',
              color: '#ef4444',
              fontSize: '13px',
              marginBottom: '16px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
            }}
          >
            ⚠️ {error}
          </div>
        )}

        {success && (
          <div
            style={{
              padding: '12px 16px',
              background: 'rgba(34, 197, 94, 0.15)',
              border: '1px solid rgba(34, 197, 94, 0.3)',
              borderRadius: '10px',
              color: '#22c55e',
              fontSize: '13px',
              marginBottom: '16px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
            }}
          >
            ✅ Measurement saved successfully!
          </div>
        )}

        <button
          type="submit"
          disabled={isSubmitting || !value}
          style={{
            width: '100%',
            padding: '16px',
            fontSize: '16px',
            fontWeight: '600',
            color: '#fff',
            background: value
              ? 'linear-gradient(135deg, #22c55e, #16a34a)'
              : 'linear-gradient(135deg, #444, #333)',
            border: 'none',
            borderRadius: '12px',
            cursor: value ? 'pointer' : 'not-allowed',
            transition: 'all 0.2s',
            opacity: value ? 1 : 0.5,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '10px',
          }}
        >
          {isSubmitting ? (
            <>
              <svg className="animate-spin" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" strokeOpacity="0.25" />
                <path d="M12 2a10 10 0 0 1 10 10" />
              </svg>
              Saving...
            </>
          ) : (
            <>
              <span>💾</span>
              Save Measurement
            </>
          )}
        </button>
      </form>
    </div>
  );
}