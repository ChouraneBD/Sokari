import { GlucoseMeasurement, ChartDataPoint } from '@/types';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api';

export async function fetchMeasurements(): Promise<GlucoseMeasurement[]> {
  const response = await fetch(`${API_BASE}/measurements`, {
    next: { revalidate: 5 },
  });
  if (!response.ok) throw new Error('Failed to fetch measurements');
  return response.json();
}

export async function fetchLatestMeasurement(): Promise<GlucoseMeasurement | null> {
  const response = await fetch(`${API_BASE}/measurements/latest`, {
    next: { revalidate: 5 },
  });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error('Failed to fetch latest measurement');
  return response.json();
}

export async function createMeasurement(data: {
  valueMgDl: number;
  measuredAt?: string;
  source?: 'MANUAL' | 'SIMULATOR';
  note?: string;
}): Promise<GlucoseMeasurement> {
  const response = await fetch(`${API_BASE}/measurements`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Failed to create measurement');
  }
  return response.json();
}

export function transformToChartData(measurements: GlucoseMeasurement[]): ChartDataPoint[] {
  return measurements
    .slice()
    .reverse()
    .map((m) => ({
      time: new Date(m.measuredAt).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
      value: m.valueMgDl,
      source: m.source,
    }));
}

export function calculateStatistics(measurements: GlucoseMeasurement[]) {
  if (measurements.length === 0) {
    return {
      current: 0,
      min: 0,
      max: 0,
      average: 0,
      inRange: 0,
      aboveRange: 0,
      belowRange: 0,
      totalMeasurements: 0,
    };
  }

  const values = measurements.map((m) => m.valueMgDl);
  const current = values[0];
  const min = Math.min(...values);
  const max = Math.max(...values);
  const average = values.reduce((a, b) => a + b, 0) / values.length;

  const inRange = values.filter((v) => v >= 70 && v <= 180).length;
  const aboveRange = values.filter((v) => v > 180).length;
  const belowRange = values.filter((v) => v < 70).length;

  return {
    current,
    min,
    max,
    average: Math.round(average * 10) / 10,
    inRange,
    aboveRange,
    belowRange,
    totalMeasurements: values.length,
  };
}