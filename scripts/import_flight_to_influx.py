import csv
import os
import time
import urllib.parse
import urllib.request
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parents[1]
CSV_PATH = BASE_DIR / "data" / "flight.csv"

INFLUX_URL = os.getenv("INFLUX_URL", "http://localhost:8086")
INFLUX_ORG = os.environ["INFLUX_ORG"]
INFLUX_BUCKET = os.getenv("INFLUX_BUCKET", "flight")
INFLUX_TOKEN = os.environ["INFLUX_TOKEN"]

# 비행 좌표 하나당 5초 간격
STEP_NS = 5_000_000_000

points = []

with open(CSV_PATH, newline="", encoding="utf-8") as f:
    reader = csv.DictReader(f)

    for row in reader:
        points.append(
            {
                "longitude": float(row["longitude"]),
                "latitude": float(row["latitude"]),
                "height": float(row["height"]),
            }
        )

if not points:
    raise RuntimeError("flight.csv에 좌표가 없습니다.")

# 현재 시각 기준으로 데이터를 배치
# 5분 단위로 고정해 같은 시각에 재실행할 때 중복을 줄임
now_ns = time.time_ns()
five_minutes_ns = 300 * 1_000_000_000
end_ns = (now_ns // five_minutes_ns) * five_minutes_ns

start_ns = end_ns - (len(points) - 1) * STEP_NS

lines = []

for index, point in enumerate(points):
    timestamp = start_ns + index * STEP_NS

    lines.append(
        "flight_path,aircraft=Cesium_Air "
        f"longitude={point['longitude']},"
        f"latitude={point['latitude']},"
        f"height={point['height']} "
        f"{timestamp}"
    )

body = "\n".join(lines).encode("utf-8")

params = urllib.parse.urlencode(
    {
        "org": INFLUX_ORG,
        "bucket": INFLUX_BUCKET,
        "precision": "ns",
    }
)

url = f"{INFLUX_URL}/api/v2/write?{params}"

request = urllib.request.Request(
    url,
    data=body,
    method="POST",
    headers={
        "Authorization": f"Token {INFLUX_TOKEN}",
        "Content-Type": "text/plain; charset=utf-8",
        "Accept": "application/json",
    },
)

with urllib.request.urlopen(request) as response:
    if response.status != 204:
        raise RuntimeError(f"InfluxDB write failed: {response.status}")

print(f"Successfully wrote {len(points)} flight points.")
print(f"Bucket: {INFLUX_BUCKET}")