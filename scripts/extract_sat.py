from pathlib import Path
import math
import re

ROOT = Path(__file__).resolve().parents[1]
SOURCE = next(ROOT.glob("data/onbspace-sledge_all_*.lp"))
OUTPUT = ROOT / "data" / "satellite.lp"

FIELDS = {
    "pos_lla.lat_deg": "latitude",
    "pos_lla.lon_deg": "longitude",
    "pos_lla.alt_km": "height",
}

patterns = {
    key: re.compile(
        r"(?:^|,)" + re.escape(key) + r"=([^, ]+)"
    )
    for key in FIELDS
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
            measurement, rest = line.strip().split(" ", 1)
            fields, timestamp = rest.rsplit(" ", 1)

            values = {}

            for field, name in FIELDS.items():
                match = patterns[field].search(fields)
                if not match:
                    break
                values[name] = float(match.group(1))

            if len(values) != 3:
                continue

            lat = values["latitude"]
            lon = values["longitude"]
            height = values["height"] * 1000

            if not all(math.isfinite(v) for v in (lat, lon, height)):
                continue

            if not (-90 <= lat <= 90 and -180 <= lon <= 180):
                continue

            ts = int(timestamp)

            output.write(
                "satellite_position,satellite=simulation "
                f"latitude={lat},longitude={lon},height={height} "
                f"{ts}\n"
            )

            count += 1
            if first_time is None:
                first_time = ts
            last_time = ts

        except (ValueError, IndexError):
            continue

print(f"Extracted {count} satellite positions")
print(f"First timestamp: {first_time}")
print(f"Last timestamp: {last_time}")
print(f"Saved to: {OUTPUT}")
