# 데이터

패널에 필요한 데이터 형식과, InfluxDB에 저장하고 조회하는 방법을 설명합니다.

## 패널이 요구하는 필드

패널은 measurement 이름이 아니라 **쿼리 결과의 필드 이름**으로 데이터를 찾습니다. 같은 형식이면 다른 데이터 소스도 연결할 수 있지만, 저장소에서 확인한 구성은 InfluxDB Flux입니다.

### 위치 (필수)

| 필드 | 단위 | 조건 |
|---|---|---|
| 시간 | Grafana time 타입 | 이름은 무관 |
| `latitude` | 도(°) | -90 ~ 90 |
| `longitude` | 도(°) | -180 ~ 180 |
| `height` | **미터(m)** | 50m 미만은 화면에서 50m로 표시 |

- 네 필드가 **같은 프레임(표)** 에 있어야 하고, 이름의 대소문자는 구분하지 않습니다.
- 값이 잘못된 행은 버리고, 같은 시각의 행은 하나만 사용합니다.
- **유효한 위치가 2개 이상**이어야 합니다. 부족하면 지구본 대신 안내 문구가 나타납니다.

### 자세 (선택)

| 필드 | 단위 |
|---|---|
| 시간 | Grafana time 타입 |
| `roll`, `pitch`, `yaw` | 도(°) |

- 네 필드가 같은 프레임에 있어야 하고, 이름은 **소문자로 정확히** 일치해야 합니다.
- 위치와 시각이 똑같지 않아도 됩니다. 각 위치에 **5초 이내에서 가장 가까운 자세**를 연결합니다.
- 연결할 자세가 없는 점은 회색, 값은 `No data`로 표시됩니다.

## InfluxDB 저장 구조

| bucket | measurement | tag | field | 용도 |
|---|---|---|---|---|
| `satellite` | `satellite_position` | `satellite` | `latitude`, `longitude`, `height` | 위성 위치 |
| `satellite` | `satellite_attitude` | `satellite` | `roll`, `pitch`, `yaw` | 위성 자세 |
| `flight` | `flight_path` | `aircraft` | `longitude`, `latitude`, `height` | 비행 경로 |

Line protocol 예시입니다. 시각은 나노초입니다.

```text
satellite_position,satellite=demo latitude=0.000000,longitude=127.000000,height=550000.0 1767225600000000000
satellite_attitude,satellite=demo roll=0.0000,pitch=14.3828,yaw=0.0000 1767225600000000000
```

## Flux 쿼리

위성 모드에서는 한 패널에 **쿼리 두 개**를 추가합니다. 완성된 예는 [cesium-demo.json](../provisioning/dashboards/cesium-demo.json)에 있습니다.

### Query A: 위치

```flux
from(bucket: "satellite")
  |> range(start: v.timeRangeStart, stop: v.timeRangeStop)
  |> filter(fn: (r) => r._measurement == "satellite_position")
  |> filter(fn: (r) => r._field == "latitude" or r._field == "longitude" or r._field == "height")
  |> pivot(rowKey: ["_time"], columnKey: ["_field"], valueColumn: "_value")
  |> keep(columns: ["_time", "latitude", "longitude", "height"])
  |> sort(columns: ["_time"])
  |> limit(n: 1000)
```

### Query B: 자세

```flux
from(bucket: "satellite")
  |> range(start: v.timeRangeStart, stop: v.timeRangeStop)
  |> filter(fn: (r) => r._measurement == "satellite_attitude")
  |> filter(fn: (r) => r._field == "roll" or r._field == "pitch" or r._field == "yaw")
  |> aggregateWindow(every: 5s, fn: last, createEmpty: false)
  |> pivot(rowKey: ["_time"], columnKey: ["_field"], valueColumn: "_value")
  |> keep(columns: ["_time", "roll", "pitch", "yaw"])
  |> sort(columns: ["_time"])
```

비행기 모드는 Query A에서 bucket을 `flight`, measurement를 `flight_path`로 바꾼 쿼리 하나만 필요합니다.

### 쿼리 작성 시 주의

- **`pivot`은 필수입니다.** 없으면 값이 한 프레임에 모이지 않아 패널이 읽지 못합니다.
- **`limit(n: 1000)`은 앞에서부터 1,000개만 남깁니다.** 1초 간격 데이터라면 약 17분입니다. 긴 구간은 `limit`을 늘리거나 `aggregateWindow`로 간격을 넓히세요. 점이 많을수록 화면이 느려집니다.
- **`aggregateWindow`는 기본적으로 구간의 끝 시각을 붙입니다.** 위 쿼리의 자세 값은 표시된 시각보다 최대 5초 앞선 측정값일 수 있습니다.
- 예제 쿼리는 위성을 구분하지 않습니다. 한 bucket에 여러 위성이 있으면 `satellite` 태그로 필터링하세요.
- 간격을 넓히면 궤도선이 끊길 수 있습니다. 패널의 `Maximum gap`을 데이터 간격보다 크게 설정하세요.

## 데모 데이터

위성과 비행 데이터 모두 [generate_demo_data.py](../scripts/generate_demo_data.py)가 수식으로 만든 **가상 데이터**이며 실제 운항 기록이 아닙니다.

- 위성 위치는 10초, 자세는 5초 간격 (2026-01-01 00:00 UTC부터 약 96분)
- 비행 경로는 인천에서 후쿠오카까지 5초 간격 625개 좌표 (약 52분)
- 궤도선 분리 기능을 보여 주기 위해 중간에 2분의 공백이 있음

InfluxDB 볼륨이 **처음 만들어질 때 한 번만** 자동으로 적재됩니다. 파일을 다시 만들려면 `python3 scripts/generate_demo_data.py`를 실행합니다.

## 내 데이터 넣기

### line protocol 파일이 있을 때

데모 환경을 실행한 상태에서, 파일 경로를 바꿔 실행합니다.

```bash
docker compose exec -T influxdb sh -c 'influx write \
  --org "$DOCKER_INFLUXDB_INIT_ORG" \
  --token "$DOCKER_INFLUXDB_INIT_ADMIN_TOKEN" \
  --bucket satellite --precision ns' < data/satellite.lp
```

`influx write`를 `influx write dryrun`으로 바꾸면 저장하지 않고 형식만 확인할 수 있습니다. 적재 후에는 대시보드의 시간 범위를 데이터 시각에 맞추세요.

### 원본 텔레메트리에서 추출할 때

원본 파일은 저장소에 포함되지 않습니다. `data/`에 `onbspace-sledge_all_*.lp` 파일을 **하나만** 두고 실행합니다.

```bash
python3 scripts/extract_sat.py   # data/satellite.lp 생성
python3 scripts/extract_att.py   # data/attitude.lp 생성
```

두 스크립트는 `obc-tm-derived` measurement에서 다음 값을 뽑습니다.

| 원본 필드 | 변환 후 | 변환 |
|---|---|---|
| `pos_lla.lat_deg` | `latitude` | 없음 |
| `pos_lla.lon_deg` | `longitude` | 없음 |
| `pos_lla.alt_km` | `height` | **km → m (×1000)** |
| `mpt_rpy_deg.roll`, `.pitch`, `.yaw` | `roll`, `pitch`, `yaw` | 없음 |

생성된 두 파일을 위의 `influx write` 명령으로 각각 적재합니다. `data/*.lp`는 Git에서 제외되어 있으니 강제로 추가하지 마세요.

### 위성 자세 데이터 (Roll / Pitch / Yaw)

위성의 자세는 시뮬레이션 텔레메트리의 `mpt_rpy_deg` 필드를 사용합니다.

- **Roll:** 회전각
- **Pitch:** 기울기각
- **Yaw:** 방향각

단위는 모두 도(°)이며, 위치 데이터와 타임스탬프를 기준으로 매칭해 표시합니다.

`mpt_rpy_deg`의 정확한 의미와 기준 좌표계(ECI, ECEF, LVLH, 기체 좌표계 등)는 제공된 데이터만으로는 확정할 수 없어 추가 확인이 필요합니다. 현재는 3D 모델을 실제로 회전시키지 않고, 측정값을 색상과 수치로 보여 주는 데만 사용합니다.

### 비행 CSV를 현재 시각으로 넣을 때

[import_flight_to_influx.py](../scripts/import_flight_to_influx.py)는 `data/flight.csv`를 5초 간격으로, 현재 시각 무렵에 끝나도록 저장합니다.

```bash
INFLUX_URL=http://localhost:8087 INFLUX_ORG=cesium-demo INFLUX_TOKEN=cesium-demo-token \
  python3 scripts/import_flight_to_influx.py
```
