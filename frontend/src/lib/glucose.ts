export type MeasurementSource = "MANUAL" | "SIMULATOR";

export type Measurement = {
  id: number;
  valueMgDl: number;
  measuredAt: string;
  source: MeasurementSource;
  note: string | null;
};

export type GlucoseRange = "Low" | "In range" | "High";

const SIMULATOR_FRESH_MS = 25_000;

export function glucoseRange(value: number): GlucoseRange {
  if (value < 70) return "Low";
  if (value > 180) return "High";
  return "In range";
}

export function formatMgDl(value: number): string {
  return value.toFixed(1);
}

export function averageMgDl(measurements: Measurement[]): number | null {
  if (measurements.length === 0) return null;
  const total = measurements.reduce((sum, measurement) => sum + measurement.valueMgDl, 0);
  return total / measurements.length;
}

export function formatTimestamp(iso: string): string {
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));
}

export function formatClock(iso: string): string {
  return new Intl.DateTimeFormat(undefined, {
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));
}

export function formatAge(milliseconds: number): string {
  const seconds = Math.max(0, Math.round(milliseconds / 1000));
  if (seconds < 60) return `${seconds}s ago`;
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  return `${hours}h ago`;
}

export type SimulatorFeed = {
  state: "receiving" | "idle";
  detail: string;
};

export function simulatorFeed(measurements: Measurement[], now = Date.now()): SimulatorFeed {
  const latest = measurements.find((measurement) => measurement.source === "SIMULATOR");
  if (!latest) {
    return {
      state: "idle",
      detail: "Start the Python simulator to generate readings.",
    };
  }

  const age = now - new Date(latest.measuredAt).getTime();
  if (age <= SIMULATOR_FRESH_MS) {
    return {
      state: "receiving",
      detail: `A simulated reading arrived ${formatAge(age)}.`,
    };
  }

  return {
    state: "idle",
    detail: `Last simulated reading ${formatAge(age)}.`,
  };
}
