import { RANGE_PILL } from "@/components/rangeStyle";
import type { Measurement } from "@/lib/glucose";
import { formatMgDl, formatTimestamp, glucoseRange } from "@/lib/glucose";

export function MeasurementTable({ measurements, loading = false }: { measurements: Measurement[]; loading?: boolean }) {
  return (
    <section id="readings" className="scroll-mt-6 rounded-[32px] bg-card shadow-card">
      <div className="px-5 py-5 sm:px-6">
        <h2 className="text-2xl font-extrabold">Readings</h2>
        <p className="mt-1 text-sm font-semibold text-mute">Newest first. Simulated rows come from the Python script.</p>
      </div>
      {loading ? (
        <p className="px-6 pb-8 text-sm font-semibold text-mute">Loading measurements…</p>
      ) : measurements.length === 0 ? (
        <p className="px-6 pb-8 text-sm font-semibold text-mute">No measurements recorded.</p>
      ) : (
        <>
          <ul className="space-y-3 px-4 pb-5 md:hidden">
            {measurements.map((measurement) => (
              <ReadingCard key={measurement.id} measurement={measurement} />
            ))}
          </ul>
          <div className="hidden max-h-[32rem] overflow-auto md:block">
            <table className="w-full min-w-[40rem] border-collapse text-left text-sm">
              <thead className="sticky top-0 bg-card text-mute">
                <tr>
                  <th className="px-6 py-3 text-xs font-extrabold">Measured</th>
                  <th className="px-4 py-3 text-xs font-extrabold">Glucose</th>
                  <th className="px-4 py-3 text-xs font-extrabold">Range</th>
                  <th className="px-4 py-3 text-xs font-extrabold">Source</th>
                  <th className="px-6 py-3 text-xs font-extrabold">Note</th>
                </tr>
              </thead>
              <tbody>
                {measurements.map((measurement) => {
                  const range = glucoseRange(measurement.valueMgDl);
                  const simulated = measurement.source === "SIMULATOR";
                  return (
                    <tr key={measurement.id} className="border-t border-line transition duration-200 hover:bg-mint-2">
                      <td className="px-6 py-3.5 font-semibold whitespace-nowrap">{formatTimestamp(measurement.measuredAt)}</td>
                      <td className="px-4 py-3.5 font-extrabold tabular-nums">{formatMgDl(measurement.valueMgDl)} mg/dL</td>
                      <td className="px-4 py-3.5">
                        <span className={`rounded-full px-2.5 py-1 text-xs font-extrabold ${RANGE_PILL[range]}`}>{range}</span>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className={`rounded-full px-2.5 py-1 text-xs font-extrabold ${simulated ? "bg-leaf text-ink" : "bg-butter text-ink"}`}>
                          {simulated ? "Simulated" : "Manual entry"}
                        </span>
                      </td>
                      <td className="px-6 py-3.5 font-semibold text-mute">{measurement.note || "—"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
}

function ReadingCard({ measurement }: { measurement: Measurement }) {
  const range = glucoseRange(measurement.valueMgDl);
  const simulated = measurement.source === "SIMULATOR";
  return (
    <li className="rounded-[22px] bg-mint-2 px-4 py-4">
      <div className="flex items-start justify-between gap-3">
        <p className="text-2xl font-extrabold tabular-nums">{formatMgDl(measurement.valueMgDl)}</p>
        <span className={`rounded-full px-2.5 py-1 text-xs font-extrabold ${RANGE_PILL[range]}`}>{range}</span>
      </div>
      <p className="mt-1 text-sm font-semibold text-mute">{formatTimestamp(measurement.measuredAt)} · mg/dL</p>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className={`rounded-full px-2.5 py-1 text-xs font-extrabold ${simulated ? "bg-leaf text-ink" : "bg-butter text-ink"}`}>
          {simulated ? "Simulated" : "Manual entry"}
        </span>
        <span className="text-sm font-semibold text-mute">{measurement.note || "No note"}</span>
      </div>
    </li>
  );
}
