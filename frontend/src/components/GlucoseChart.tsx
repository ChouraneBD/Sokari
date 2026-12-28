"use client";

import { useEffect, useState, type MouseEvent } from "react";

import { RANGE_DOT } from "@/components/rangeStyle";
import type { Measurement } from "@/lib/glucose";
import { formatClock, formatTimestamp, glucoseRange } from "@/lib/glucose";

const WIDTH = 720;
const HEIGHT = 300;
const PAD = { top: 24, right: 16, bottom: 36, left: 46 };

type WindowId = "all" | "24h" | "7d";

const WINDOWS: { id: WindowId; label: string }[] = [
  { id: "all", label: "All" },
  { id: "24h", label: "24h" },
  { id: "7d", label: "7 days" },
];

type GlucoseChartProps = {
  measurements: Measurement[];
  loading?: boolean;
};

export function GlucoseChart({ measurements, loading = false }: GlucoseChartProps) {
  const [windowId, setWindowId] = useState<WindowId>("all");
  const [clock, setClock] = useState<number | null>(null);

  useEffect(() => {
    const sync = () => setClock(Date.now());
    sync();
    const interval = window.setInterval(sync, 30_000);
    return () => window.clearInterval(interval);
  }, []);

  const points = [...measurements]
    .reverse()
    .filter((point) => windowId === "all" || (clock != null && inWindow(point.measuredAt, windowId, clock)));

  return (
    <section id="history" className="scroll-mt-6 rounded-[32px] bg-card p-5 shadow-card sm:p-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl font-extrabold">History</h2>
          <p className="mt-1 text-sm font-semibold text-mute">Shaded band is the 70–180 mg/dL display range.</p>
        </div>
        <div className="inline-flex rounded-full bg-mint p-1" role="group" aria-label="Chart range">
          {WINDOWS.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={windowId === item.id}
              onClick={() => setWindowId(item.id)}
              className={`rounded-full px-4 py-1.5 text-sm font-extrabold transition duration-200 ${
                windowId === item.id ? "bg-leaf text-ink" : "text-mute hover:text-ink"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <ul className="mt-4 flex flex-wrap gap-2 text-xs font-bold text-mute">
        <li className="inline-flex items-center gap-1.5 rounded-full bg-mint-2 px-3 py-1">
          <span className="h-2 w-2 rounded-full" style={{ background: RANGE_DOT.Low }} />
          Low
        </li>
        <li className="inline-flex items-center gap-1.5 rounded-full bg-mint-2 px-3 py-1">
          <span className="h-2 w-2 rounded-full" style={{ background: RANGE_DOT["In range"] }} />
          In range
        </li>
        <li className="inline-flex items-center gap-1.5 rounded-full bg-mint-2 px-3 py-1">
          <span className="h-2 w-2 rounded-full" style={{ background: RANGE_DOT.High }} />
          High
        </li>
      </ul>

      {loading ? (
        <p className="mt-8 mb-4 text-sm font-semibold text-mute">Loading the chart…</p>
      ) : measurements.length === 0 ? (
        <p className="mt-8 mb-4 text-sm font-semibold text-mute">No measurements yet. The chart fills in as readings are recorded.</p>
      ) : points.length === 0 ? (
        <p className="mt-8 mb-4 text-sm font-semibold text-mute">No readings in this stretch of time.</p>
      ) : (
        <ChartCanvas points={points} />
      )}
    </section>
  );
}

function ChartCanvas({ points }: { points: Measurement[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const values = points.map((point) => point.valueMgDl);
  const minY = Math.min(60, ...values) - 10;
  const maxY = Math.max(200, ...values) + 10;
  const innerW = WIDTH - PAD.left - PAD.right;
  const innerH = HEIGHT - PAD.top - PAD.bottom;
  const span = points[points.length - 1].measuredAt.slice(0, 10) !== points[0].measuredAt.slice(0, 10);

  const x = (index: number) => {
    if (points.length === 1) return PAD.left + innerW / 2;
    return PAD.left + (index / (points.length - 1)) * innerW;
  };
  const y = (value: number) => PAD.top + (1 - (value - minY) / (maxY - minY)) * innerH;

  const line = points
    .map((point, index) => `${index === 0 ? "M" : "L"} ${x(index).toFixed(1)} ${y(point.valueMgDl).toFixed(1)}`)
    .join(" ");
  const area =
    points.length > 1
      ? `${line} L ${x(points.length - 1).toFixed(1)} ${(PAD.top + innerH).toFixed(1)} L ${x(0).toFixed(1)} ${(PAD.top + innerH).toFixed(1)} Z`
      : "";

  const labelIndexes = points.length === 1 ? [0] : [0, points.length - 1];
  if (points.length > 2) labelIndexes.splice(1, 0, Math.floor((points.length - 1) / 2));

  const active = hover !== null ? points[hover] : undefined;

  function move(event: MouseEvent<SVGSVGElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const px = ((event.clientX - rect.left) / rect.width) * WIDTH;
    let nearest = 0;
    let best = Number.POSITIVE_INFINITY;
    points.forEach((_, index) => {
      const distance = Math.abs(x(index) - px);
      if (distance < best) {
        best = distance;
        nearest = index;
      }
    });
    setHover(nearest);
  }

  return (
    <div className="relative mt-4">
      {active && (
        <div
          className="pointer-events-none absolute z-10 rounded-2xl bg-card px-3 py-2 shadow-card"
          style={{
            left: `${(x(hover ?? 0) / WIDTH) * 100}%`,
            top: `${(y(active.valueMgDl) / HEIGHT) * 100}%`,
            transform: `translate(-50%, ${y(active.valueMgDl) < 70 ? "16px" : "-120%"})`,
          }}
        >
          <p className="text-sm font-extrabold tabular-nums">{active.valueMgDl.toFixed(1)} mg/dL</p>
          <p className="text-xs font-semibold text-mute">{formatTimestamp(active.measuredAt)}</p>
        </div>
      )}
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        role="img"
        aria-label={`Glucose history chart with ${points.length} readings`}
        className="h-auto w-full"
        onMouseMove={move}
        onMouseLeave={() => setHover(null)}
      >
        <rect
          x={PAD.left}
          y={y(180)}
          width={innerW}
          height={Math.max(0, y(70) - y(180))}
          rx="12"
          fill="#c8f26e"
          opacity="0.28"
        />
        {[70, 180].map((tick) => (
          <g key={tick}>
            <line x1={PAD.left} x2={WIDTH - PAD.right} y1={y(tick)} y2={y(tick)} stroke="#e3eadc" strokeDasharray="4 6" />
            <text x={8} y={y(tick) + 4} fill="#6d756b" fontSize="12" fontFamily="Nunito, sans-serif" fontWeight="700">
              {tick}
            </text>
          </g>
        ))}
        {area && <path d={area} fill="#c8f26e" opacity="0.45" />}
        <path d={line} fill="none" stroke="#2f7a32" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
        {hover !== null && (
          <line
            x1={x(hover)}
            x2={x(hover)}
            y1={PAD.top}
            y2={PAD.top + innerH}
            stroke="#f15f24"
            strokeOpacity="0.35"
            strokeDasharray="3 4"
          />
        )}
        {points.length <= 48 &&
          points.map((point, index) => (
            <circle
              key={point.id}
              cx={x(index)}
              cy={y(point.valueMgDl)}
              r={index === hover ? 6 : index === points.length - 1 ? 5 : 3.5}
              fill={RANGE_DOT[glucoseRange(point.valueMgDl)]}
              stroke="#ffffff"
              strokeWidth={index === points.length - 1 || index === hover ? 2.5 : 0}
            >
              <title>{`${formatTimestamp(point.measuredAt)} · ${point.valueMgDl.toFixed(1)} mg/dL`}</title>
            </circle>
          ))}
        {labelIndexes.map((index) => {
          const atStart = points.length > 1 && index === 0;
          const atEnd = points.length > 1 && index === points.length - 1;
          const anchor = atStart ? "start" : atEnd ? "end" : "middle";
          const labelX = atStart ? PAD.left : atEnd ? WIDTH - PAD.right : x(index);
          return (
            <text
              key={index}
              x={labelX}
              y={HEIGHT - 10}
              textAnchor={anchor}
              fill="#6d756b"
              fontSize="12"
              fontFamily="Nunito, sans-serif"
              fontWeight="700"
            >
              {span ? formatTimestamp(points[index].measuredAt) : formatClock(points[index].measuredAt)}
            </text>
          );
        })}
      </svg>
    </div>
  );
}

function inWindow(iso: string, windowId: WindowId, now: number) {
  const span = windowId === "24h" ? 86_400_000 : 7 * 86_400_000;
  return new Date(iso).getTime() >= now - span;
}
