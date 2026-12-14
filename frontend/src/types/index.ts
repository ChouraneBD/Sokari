export interface GlucoseMeasurement {
  id: number;
  valueMgDl: number;
  measuredAt: string;
  source: 'MANUAL' | 'SIMULATOR';
  note: string | null;
}

export interface GlucoseStatistics {
  current: number;
  min: number;
  max: number;
  average: number;
  inRange: number;
  aboveRange: number;
  belowRange: number;
  totalMeasurements: number;
}

export interface ChartDataPoint {
  time: string;
  value: number;
  source: 'MANUAL' | 'SIMULATOR';
}