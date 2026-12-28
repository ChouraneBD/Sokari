"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { Header, MobileNav, Sidebar, scrollToSection, type SectionId } from "@/components/Chrome";
import { DeviceStatus } from "@/components/DeviceStatus";
import { GlucoseChart } from "@/components/GlucoseChart";
import { Mascot } from "@/components/Mascot";
import { MeasurementForm } from "@/components/MeasurementForm";
import { MeasurementTable } from "@/components/MeasurementTable";
import { ApiError, fetchMeasurements } from "@/lib/api";
import type { GlucoseRange, Measurement } from "@/lib/glucose";
import { averageMgDl, formatMgDl, formatTimestamp, glucoseRange, simulatorFeed } from "@/lib/glucose";

const SECTIONS: SectionId[] = ["overview", "history", "readings", "log", "device"];

export function Dashboard() {
  const [measurements, setMeasurements] = useState<Measurement[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [pollError, setPollError] = useState<string | null>(null);
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null);
  const [active, setActive] = useState<SectionId>("overview");
  const [now, setNow] = useState<number | null>(null);
  const requestId = useRef(0);

  const load = useCallback(async () => {
    const id = ++requestId.current;
    try {
      const data = await fetchMeasurements();
      if (id !== requestId.current) return;
      setMeasurements(data);
      setStatus("ready");
      setPollError(null);
      setUpdatedAt(new Date());
    } catch (error) {
      if (id !== requestId.current) return;
      const message = error instanceof ApiError ? error.message : "Cannot reach the backend.";
      setPollError(message);
      setStatus((current) => (current === "ready" ? "ready" : "error"));
    }
  }, []);

  useEffect(() => {
    const initial = window.setTimeout(() => {
      setNow(Date.now());
      void load();
    }, 0);
    const interval = window.setInterval(() => {
      setNow(Date.now());
      void load();
    }, 5000);
    return () => {
      window.clearTimeout(initial);
      window.clearInterval(interval);
    };
  }, [load]);

  useEffect(() => {
    const nodes = SECTIONS.map((id) => document.getElementById(id)).filter((node): node is HTMLElement => node !== null);
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        const id = visible?.target.id;
        if (id && SECTIONS.includes(id as SectionId)) setActive(id as SectionId);
      },
      { rootMargin: "-10% 0px -70% 0px", threshold: [0.2, 0.45, 0.7] },
    );
    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [status]);

  function select(id: SectionId) {
    setActive(id);
    scrollToSection(id);
  }

  function openLog() {
    setActive("log");
    scrollToSection("log");
    window.setTimeout(() => document.getElementById("glucose-value")?.focus({ preventScroll: true }), 350);
  }

  const latest = measurements[0];
  const average = averageMgDl(measurements);
  const offline = status === "error";
  const loading = status === "loading";
  const inRangeCount = measurements.filter((measurement) => glucoseRange(measurement.valueMgDl) === "In range").length;
  const feed =
    now == null
      ? { state: "idle" as const, detail: "Checking the simulator feed." }
      : simulatorFeed(measurements, now);
  const updatedLabel = updatedAt && status === "ready" ? formatTimestamp(updatedAt.toISOString()) : null;

  const subtitle = `Patient view of recorded glucose measurements, in mg/dL.${updatedLabel ? ` Updated ${updatedLabel}.` : ""}`;

  const notices = [
    loading
      ? { title: "Checking the log", detail: "Fetching measurements from the API." }
      : offline
        ? { title: "Backend unreachable", detail: pollError || "The API is not responding." }
        : { title: feed.state === "receiving" ? "Simulated feed receiving" : "Simulated feed idle", detail: feed.detail },
    ...(updatedLabel ? [{ title: "Last refresh", detail: updatedLabel }] : []),
    ...(status === "ready" && pollError ? [{ title: "Refresh failed", detail: pollError }] : []),
  ];

  return (
    <div className="min-h-screen bg-mint">
      <div className="mx-auto flex min-h-screen w-full max-w-[1440px]">
        <Sidebar active={active} readingCount={loading ? 0 : measurements.length} onSelect={select} />
        <div className="min-w-0 flex-1 px-4 pt-5 pb-28 sm:px-6 lg:px-6 lg:pt-7 lg:pb-10">
          <Header subtitle={subtitle} alert={offline || Boolean(pollError)} notices={notices} onAdd={openLog} />

          <main className="mt-6 flex flex-col gap-4">
            {offline && (
              <p role="alert" className="rounded-[24px] bg-[#ffe8dc] px-5 py-4 text-sm font-semibold text-[#9a3412]">
                {pollError} Start the Spring Boot API, then this page will retry every few seconds.
              </p>
            )}

            {status === "ready" && pollError && (
              <p role="status" className="rounded-[24px] bg-butter px-5 py-4 text-sm font-semibold text-[#7c4a12]">
                Refresh failed: {pollError} Showing the last readings received from the backend.
              </p>
            )}

            <div className="grid items-stretch gap-4 lg:grid-cols-3">
              <section id="overview" className="relative scroll-mt-6 overflow-hidden rounded-[32px] bg-leaf px-6 py-7 sm:px-8 lg:col-span-2">
                <span className="pointer-events-none absolute -top-10 -right-8 h-40 w-40 rounded-full bg-white/45" />
                <span className="pointer-events-none absolute top-16 right-36 hidden h-16 w-16 rounded-full bg-white/55 sm:block" />
                <div className="relative z-10 max-w-xl sm:pr-40 lg:pr-48">
                  <p className="text-sm font-extrabold text-ink/70">Latest reading</p>
                  {latest ? (
                    <p className="mt-3 text-6xl font-extrabold tracking-tight tabular-nums sm:text-7xl">
                      {formatMgDl(latest.valueMgDl)}
                      <span className="ml-2 text-lg font-bold text-ink/60">mg/dL</span>
                    </p>
                  ) : (
                    <p className="mt-3 text-4xl font-extrabold tracking-tight text-ink/80">No reading yet</p>
                  )}
                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    {latest && <RangeBadge range={glucoseRange(latest.valueMgDl)} />}
                    {(loading || latest) && (
                      <p className="text-sm font-bold text-ink/70">
                        {loading || !latest ? "Fetching the latest reading" : formatTimestamp(latest.measuredAt)}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={openLog}
                    className="mt-6 rounded-full bg-coral px-6 py-3 text-sm font-extrabold text-white transition duration-200 hover:bg-coral-deep"
                  >
                    Add a reading
                  </button>
                </div>
                <MascotPeek />
              </section>
              <DeviceStatus measurements={measurements} offline={offline} offlineDetail={pollError} loading={loading} now={now} />
            </div>

            <section className="grid gap-4 sm:grid-cols-3">
              <Stat
                label="Average"
                tone="butter"
                value={average === null ? "—" : formatMgDl(average)}
                unit={average === null ? undefined : "mg/dL"}
                detail={
                  average === null
                    ? "Waiting for measurements"
                    : `Across ${measurements.length} recorded ${measurements.length === 1 ? "reading" : "readings"}`
                }
              />
              <Stat
                label="Recorded"
                tone="white"
                value={loading ? "—" : String(measurements.length)}
                detail="Measurements returned by the API"
              />
              <Stat
                label="In range"
                tone="leaf"
                value={loading ? "—" : String(inRangeCount)}
                detail={loading || measurements.length === 0 ? "Waiting for measurements" : "Inside the 70–180 mg/dL display range"}
              />
            </section>

            <div className="grid items-start gap-4 lg:grid-cols-3">
              <div className="lg:col-span-2">
                <GlucoseChart measurements={measurements} loading={loading} />
              </div>
              <MeasurementForm onSaved={load} />
            </div>

            <MeasurementTable measurements={measurements} loading={loading} />

            <footer className="px-1 pt-2 pb-2 text-xs leading-5 font-semibold text-mute">
              Sokari prototype. Rows marked Simulated are produced by software and are not clinical measurements. The 70–180 mg/dL
              band is a display range for this screen, not medical advice.
            </footer>
          </main>
        </div>
      </div>
      <MobileNav active={active} readingCount={loading ? 0 : measurements.length} onSelect={select} />
    </div>
  );
}

function MascotPeek() {
  return (
    <>
      <span className="relative z-10 mt-2 block sm:hidden">
        <MascotMark />
      </span>
      <span className="pointer-events-none absolute right-0 bottom-0 z-10 hidden w-56 sm:block lg:w-64">
        <MascotMark />
      </span>
    </>
  );
}

function MascotMark() {
  return <Mascot className="h-44 w-44 sm:h-auto sm:w-full" />;
}

function RangeBadge({ range }: { range: GlucoseRange }) {
  const tone =
    range === "High" ? "text-coral" : range === "Low" ? "text-[#9a6a12]" : "text-leaf-deep";
  return <span className={`rounded-full bg-white px-3 py-1 text-xs font-extrabold ${tone}`}>{range}</span>;
}

function Stat({
  label,
  value,
  unit,
  detail,
  tone,
}: {
  label: string;
  value: string;
  unit?: string;
  detail: string;
  tone: "butter" | "white" | "leaf";
}) {
  const surface = tone === "butter" ? "bg-butter" : tone === "leaf" ? "bg-leaf" : "bg-card shadow-card";
  return (
    <section className={`rounded-[28px] px-5 py-5 transition duration-200 hover:-translate-y-0.5 ${surface}`}>
      <h2 className="text-sm font-extrabold text-ink/65">{label}</h2>
      <p className={`mt-3 text-4xl font-extrabold tracking-tight tabular-nums ${value === "—" ? "text-ink/30" : ""}`}>
        {value}
        {unit && <span className="ml-2 text-sm font-bold text-ink/55">{unit}</span>}
      </p>
      <p className="mt-2 text-sm font-semibold text-ink/60">{detail}</p>
    </section>
  );
}
