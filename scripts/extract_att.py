from pathlib import Path
import math
import re

ROOT = Path(__file__).resolve().parents[1]
SOURCE = next((ROOT / "data").glob("onbspace-sledge_all_*.lp"))
OUTPUT = ROOT / "data" / "attitude.lp"

FIELDS = {
    "mpt_rpy_deg.roll": "roll",
    "mpt_rpy_deg.pitch": "pitch",
    "mpt_rpy_deg.yaw": "yaw",
}

patterns = {
    field: re.compile(
        r"(?:^|,)" + re.escape(field) + r"=([^, ]+)"
    )
    for field in FIELDS
}

count = 0
first_time = None
last_time = None

with SOURCE.open("r", encoding="utf-8") as source, \
    OUTPUT.open("w", encoding="utf-8") as output:

    for line in source:
        if not line.startswith("obc-tm-derived "):
            continue

        try:
            _, fields, timestamp = line.rstrip("\n").split(" ", 2)

            values = {}

            for field, name in FIELDS.items():
                match = patterns[field].search(fields)
                if match is None:
                    break

                values[name] = float(match.group(1))

            if len(values) != 3:
                continue

            if not all(math.isfinite(v) for v in values.values()):
                continue

            ts = int(timestamp)

            output.write(
                "satellite_attitude,satellite=simulation "
                f"roll={values['roll']},"
                f"pitch={values['pitch']},"
                f"yaw={values['yaw']} "
                f"{ts}\n"
            )

            count += 1

            if first_time is None:
                first_time = ts

            last_time = ts

        except (ValueError, IndexError):
            continue

print(f"Extracted {count} attitude samples")
print(f"First timestamp: {first_time}")
print(f"Last timestamp: {last_time}")
print(f"Saved to: {OUTPUT}")
