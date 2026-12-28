import type { GlucoseRange } from "@/lib/glucose";

export const RANGE_PILL: Record<GlucoseRange, string> = {
  Low: "bg-butter text-[#7a5310]",
  "In range": "bg-leaf text-[#245624]",
  High: "bg-[#ffe1d2] text-[#c2410c]",
};

export const RANGE_DOT: Record<GlucoseRange, string> = {
  Low: "#c4922a",
  "In range": "#2f7a32",
  High: "#f15f24",
};
