import type { Measurement, MeasurementSource } from "@/lib/glucose";

export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";

export type FieldErrors = Record<string, string>;

export class ApiError extends Error {
  fieldErrors: FieldErrors;

  constructor(message: string, fieldErrors: FieldErrors = {}) {
    super(message);
    this.name = "ApiError";
    this.fieldErrors = fieldErrors;
  }
}

export type NewMeasurement = {
  valueMgDl: number;
  measuredAt?: string;
  source: MeasurementSource;
  note?: string;
};

export async function fetchMeasurements(): Promise<Measurement[]> {
  const response = await request("/api/measurements");
  return response.json();
}

export async function createMeasurement(measurement: NewMeasurement): Promise<Measurement> {
  const response = await request("/api/measurements", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(measurement),
  });
  return response.json();
}

async function request(path: string, init?: RequestInit): Promise<Response> {
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, { cache: "no-store", ...init });
  } catch {
    throw new ApiError(`Cannot reach the backend at ${API_URL}.`);
  }

  if (!response.ok) {
    throw await readError(response);
  }
  return response;
}

async function readError(response: Response): Promise<ApiError> {
  try {
    const body = (await response.json()) as { message?: string; fieldErrors?: FieldErrors };
    return new ApiError(body.message || `Request failed (${response.status}).`, body.fieldErrors ?? {});
  } catch {
    return new ApiError(`Request failed (${response.status}).`);
  }
}
