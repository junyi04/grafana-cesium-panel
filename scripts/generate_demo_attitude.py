"""Generate synthetic attitude data for the demo.

Only the satellite positions (demo/satellite.lp.gz) come from real simulation
data. Roll, pitch and yaw are made up here so that the colour features of the
panel can be shown. They do not describe the real attitude of the satellite.

    python3 scripts/generate_demo_attitude.py
"""

import gzip
import math
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parents[1]
POSITIONS = BASE_DIR / "demo" / "satellite.lp.gz"
OUTPUT = BASE_DIR / "demo" / "attitude.lp.gz"

STEP_NS = 1_000_000_000  # one sample per second


def wrap(deg: float) -> float:
    """Wrap an angle to the range [-180, 180)."""
    return (deg + 180.0) % 360.0 - 180.0


def position_time_range() -> tuple[int, int]:
    first = last = None
    with gzip.open(POSITIONS, "rt", encoding="utf-8") as f:
        for line in f:
            ts = int(line.rsplit(" ", 1)[1])
            first = ts if first is None else min(first, ts)
            last = ts if last is None else max(last, ts)
    if first is None:
        raise SystemExit(f"No positions in {POSITIONS}")
    return first, last


def main() -> None:
    first, last = position_time_range()
    start = first - first % STEP_NS
    count = 0
    with gzip.open(OUTPUT, "wt", encoding="utf-8", compresslevel=9) as out:
        for ts in range(start, last + STEP_NS, STEP_NS):
            t = (ts - start) / 1e9
            roll = wrap(170.0 * math.sin(2 * math.pi * t / 900.0))
            pitch = 60.0 * math.sin(2 * math.pi * t / 1300.0 + 1.0)
            yaw = wrap(t * 0.4)
            out.write(
                f"satellite_attitude,satellite=simulation "
                f"roll={roll:.4f},pitch={pitch:.4f},yaw={yaw:.4f} {ts}\n"
            )
            count += 1
    print(f"Wrote {count} attitude samples to {OUTPUT.relative_to(BASE_DIR)}")


if __name__ == "__main__":
    main()
