#!/usr/bin/env python3
"""Sokari glucose simulator.

Posts synthetic glucose readings to the Sokari backend.
Every value this script sends is simulated. These are not real patient measurements.

Start:  python3 simulate_glucose.py
Stop:   Ctrl+C
"""

from __future__ import annotations

import argparse
import json
import random
import sys
import time
import urllib.error
import urllib.request
from datetime import datetime, timezone

SIMULATED_NOTE = "Simulated reading. Not a real patient measurement."
USER_AGENT = "sokari-glucose-simulator/0.1"


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Send simulated glucose readings to the Sokari API. Not real patient data."
    )
    parser.add_argument(
        "--url",
        default="http://localhost:8080/api/measurements",
        help="Measurement creation endpoint (default: %(default)s)",
    )
    parser.add_argument("--min-interval", type=float, default=10, help="Minimum seconds between readings")
    parser.add_argument("--max-interval", type=float, default=15, help="Maximum seconds between readings")
    parser.add_argument(
        "--count",
        type=int,
        default=None,
        help="Stop after sending this many readings (default: run until Ctrl+C)",
    )
    args = parser.parse_args()
    if args.min_interval <= 0 or args.max_interval <= 0:
        parser.error("intervals must be greater than 0")
    if args.min_interval > args.max_interval:
        parser.error("--min-interval cannot be greater than --max-interval")
    if args.count is not None and args.count < 1:
        parser.error("--count must be at least 1")
    return args


def next_value(current: float) -> float:
    pull = (115 - current) * 0.08
    delta = random.uniform(-12, 12) + pull
    value = min(280.0, max(55.0, current + delta))
    return round(value, 1)


def post_reading(url: str, value: float) -> None:
    measured_at = datetime.now(timezone.utc).isoformat(timespec="seconds").replace("+00:00", "Z")
    payload = {
        "valueMgDl": value,
        "measuredAt": measured_at,
        "source": "SIMULATOR",
        "note": SIMULATED_NOTE,
    }
    request = urllib.request.Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        headers={
            "Content-Type": "application/json",
            "Accept": "application/json",
            "User-Agent": USER_AGENT,
        },
        method="POST",
    )
    with urllib.request.urlopen(request, timeout=5) as response:
        print(f"[simulated] {measured_at}  {value:.1f} mg/dL  -> HTTP {response.status}", flush=True)


def main() -> int:
    args = parse_args()
    value = round(random.uniform(90, 140), 1)

    print("Sokari glucose simulator", flush=True)
    print("SIMULATED DATA — these are not real patient measurements.", flush=True)
    print(f"Posting to {args.url}", flush=True)
    print(f"A new reading every {args.min_interval:g}–{args.max_interval:g} seconds.", flush=True)
    if args.count is not None:
        print(f"Stopping after {args.count} reading(s).", flush=True)
    print("Press Ctrl+C to stop.", flush=True)

    sent = 0
    try:
        while True:
            try:
                post_reading(args.url, value)
            except urllib.error.HTTPError as exc:
                body = exc.read().decode("utf-8", errors="replace").strip()
                print(f"[simulated] API returned HTTP {exc.code}: {body}", flush=True)
            except urllib.error.URLError as exc:
                print(f"[simulated] Could not reach the API ({exc.reason}). Retrying.", flush=True)
            except TimeoutError:
                print("[simulated] API request timed out. Retrying.", flush=True)

            sent += 1
            if args.count is not None and sent >= args.count:
                print(f"Sent {sent} reading(s). Done.", flush=True)
                return 0

            time.sleep(random.uniform(args.min_interval, args.max_interval))
            value = next_value(value)
    except KeyboardInterrupt:
        print("\nSimulator stopped.", flush=True)
        return 0


if __name__ == "__main__":
    sys.exit(main())
