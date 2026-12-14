'use client';

import React from 'react';
import { GlucoseMeasurement } from '@/types';

interface MeasurementsListProps {
  measurements: GlucoseMeasurement[];
}

function formatDate(dateString: string) {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function getValueColor(value: number) {
  if (value < 70) return '#3b82f6';
  if (value > 180) return '#ef4444';
  return '#22c55e';
}

function getSourceBadge(source: 'MANUAL' | 'SIMULATOR') {
  const styles = {
    MANUAL: { bg: 'rgba(34, 197, 94, 0.2)', color: '#22c55e', label: '👤 Manual' },
    SIMULATOR: { bg: 'rgba(168, 85, 247, 0.2)', color: '#a855f7', label: '🤖 Simulator' },
  };
  return styles[source];
}

export function MeasurementsList({ measurements }: MeasurementsListProps) {
  if (!measurements.length) {
    return (
      <div style={{ textAlign: 'center', padding: '60px 20px', color: '#666' }}>
        <div style={{ fontSize: '48px', marginBottom: '16px' }}>📭</div>
        <p style={{ fontSize: '16px' }}>No measurements recorded yet</p>
        <p style={{ fontSize: '13px', marginTop: '8px' }}>Add a manual reading or wait for simulator data</p>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '400px', overflowY: 'auto', paddingRight: '8px' }}>
      {measurements.map((measurement) => {
        const sourceStyle = getSourceBadge(measurement.source);
        const valueColor = getValueColor(measurement.valueMgDl);

        return (
          <div
            key={measurement.id}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '16px 20px',
              background: 'rgba(255,255,255,0.02)',
              border: '1px solid rgba(255,255,255,0.05)',
              borderRadius: '14px',
              transition: 'all 0.2s',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div
                style={{
                  width: '48px',
                  height: '48px',
                  borderRadius: '12px',
                  background: `${valueColor}20`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '20px',
                }}
              >
                {measurement.source === 'MANUAL' ? '👤' : '🤖'}
              </div>
              <div>
                <div style={{ fontSize: '18px', fontWeight: '700', color: '#fff' }}>
                  {measurement.valueMgDl.toFixed(1)} mg/dL
                </div>
                <div style={{ fontSize: '12px', color: '#888', marginTop: '2px' }}>
                  {formatDate(measurement.measuredAt)}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <span
                style={{
                  padding: '4px 12px',
                  borderRadius: '20px',
                  fontSize: '11px',
                  fontWeight: 600,
                  background: sourceStyle.bg,
                  color: sourceStyle.color,
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px',
                }}
              >
                {sourceStyle.label}
              </span>
              {measurement.note && (
                <span style={{ fontSize: '12px', color: '#666', maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {measurement.note}
                </span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}