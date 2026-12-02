"""Generate synthetic demo data (no company data is used).

Writes demo/satellite.lp, demo/flight.lp and data/flight.csv. Timestamps are fixed so that the
provisioned dashboard always shows the same result.
"""
import math
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "demo"
START = int(datetime(2026, 1, 1, tzinfo=timezone.utc).timestamp())

ALTITUDE_M = 550_000.0
INCLINATION = math.radians(97.6)
PERIOD_S = 5739.0  # circular orbit at 550 km
EARTH_ROTATION = 7.2921159e-5  # rad/s
DURATION_S = 5740
POSITION_STEP_S = 10
ATTITUDE_STEP_S = 5
GAP_S = range(3000, 3120)  # missing on purpose: demonstrates "Disconnect large gaps"

FLIGHT_STEP_S = 5
FLIGHT_POINTS = 625
FLIGHT_FROM = (37.4602, 126.4407)  # Incheon
FLIGHT_TO = (33.5859, 130.4507)  # Fukuoka
CRUISE_M = 10_000.0


def position(t):
    u = 2 * math.pi * t / PERIOD_S
    lat = math.asin(math.sin(INCLINATION) * math.sin(u))
    lon = math.atan2(math.cos(INCLINATION) * math.sin(u), math.cos(u))
    lon += math.radians(127) - EARTH_ROTATION * t
    return math.degrees(lat), (math.degrees(lon) + 180) % 360 - 180


def attitude(t):
    p = 2 * math.pi * t / PERIOD_S
    return 60 * math.sin(2 * p), 30 * math.sin(3 * p + 0.5), 120 * math.sin(p)


def flight_position(f):
    """Great-circle position at fraction f (0..1), with smooth climb and descent."""
    (lat1, lon1), (lat2, lon2) = [tuple(map(math.radians, p)) for p in (FLIGHT_FROM, FLIGHT_TO)]
    d = math.acos(
        math.sin(lat1) * math.sin(lat2) + math.cos(lat1) * math.cos(lat2) * math.cos(lon2 - lon1)
    )
    a, b = math.sin((1 - f) * d) / math.sin(d), math.sin(f * d) / math.sin(d)
    x = a * math.cos(lat1) * math.cos(lon1) + b * math.cos(lat2) * math.cos(lon2)
    y = a * math.cos(lat1) * math.sin(lon1) + b * math.cos(lat2) * math.sin(lon2)
    z = a * math.sin(lat1) + b * math.sin(lat2)
    phase = min(1.0, f / 0.25, (1 - f) / 0.25)
    height = CRUISE_M * (1 - math.cos(math.pi * phase)) / 2
    return math.degrees(math.atan2(y, x)), math.degrees(math.atan2(z, math.hypot(x, y))), height


def write(name, lines):
    path = OUT / name
    path.write_text("\n".join(lines) + "\n", encoding="utf-8", newline="\n")
    print(f"{path}: {len(lines)} lines")


OUT.mkdir(exist_ok=True)
lines = []

for t in range(0, DURATION_S, ATTITUDE_STEP_S):
    if t in GAP_S:
        continue

    ns = (START + t) * 1_000_000_000

    if t % POSITION_STEP_S == 0:
        lat, lon = position(t)
        lines.append(
            "satellite_position,satellite=demo "
            f"latitude={lat:.6f},longitude={lon:.6f},height={ALTITUDE_M} {ns}"
        )

    roll, pitch, yaw = attitude(t)
    lines.append(
        "satellite_attitude,satellite=demo "
        f"roll={roll:.4f},pitch={pitch:.4f},yaw={yaw:.4f} {ns}"
    )

write("satellite.lp", lines)

flight = [flight_position(i / (FLIGHT_POINTS - 1)) for i in range(FLIGHT_POINTS)]

write(
    "flight.lp",
    [
        f"flight_path,aircraft=Cesium_Air longitude={lon:.6f},latitude={lat:.6f},"
        f"height={height:.1f} {(START + i * FLIGHT_STEP_S) * 1_000_000_000}"
        for i, (lon, lat, height) in enumerate(flight)
    ],
)
write(
    "../data/flight.csv",
    ["id,longitude,latitude,height"]
    + [f"{i},{lon:.6f},{lat:.6f},{h:.1f}" for i, (lon, lat, h) in enumerate(flight, 1)],
)
