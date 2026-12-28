import type { Measurement } from "@/lib/glucose";
import { simulatorFeed } from "@/lib/glucose";

type DeviceStatusProps = {
  measurements: Measurement[];
  offline: boolean;
  offlineDetail?: string | null;
  loading?: boolean;
  now?: number | null;
};

export function DeviceStatus({ measurements, offline, offlineDetail, loading = false, now = null }: DeviceStatusProps) {
  const feed = now == null ? { state: "idle" as const, detail: "Checking the simulator feed." } : simulatorFeed(measurements, now);
  const receiving = !offline && !loading && feed.state === "receiving";
  const title = loading ? "Checking the log" : offline ? "Backend unreachable" : receiving ? "Simulated feed receiving" : "Simulated feed idle";
  const detail = loading ? "Fetching measurements from the API." : offline ? offlineDetail || "The API is not responding." : feed.detail;
  const dot = loading ? "bg-mute" : offline ? "bg-coral" : receiving ? "bg-leaf-deep" : "bg-[#c5cdc0]";
  const surface = offline ? "bg-[#ffe8dc]" : receiving ? "bg-butter" : "bg-card shadow-card";

  return (
    <section id="device" aria-live="polite" className={`scroll-mt-6 flex h-full flex-col justify-between rounded-[32px] p-6 ${surface}`}>
      <div>
        <div className="flex items-center gap-2">
          <span className={`h-3 w-3 rounded-full ${dot}`} aria-hidden="true" />
          <p className="text-sm font-extrabold text-ink/70">Device</p>
        </div>
        <h2 className="mt-4 text-2xl font-extrabold leading-snug">{title}</h2>
        <p className="mt-2 text-sm leading-6 font-semibold text-ink/70">{detail}</p>
      </div>
      <p className="mt-6 text-xs leading-5 font-semibold text-ink/60">
        No physical device is connected. This status only reflects the Python simulator.
      </p>
    </section>
  );
}
