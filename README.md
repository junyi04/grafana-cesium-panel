# Grafana Cesium Panel

Grafana에서 조회한 위성·항공기의 위치 데이터를 [CesiumJS](https://cesium.com/platform/cesiumjs/) 3D 지구본 위에 표시하는 패널 플러그인입니다.

![데모 대시보드: 위성 궤도와 자세(roll)](docs/images/demo.png)

## 프로젝트 소개

인턴십 과제로 Grafana와 CesiumJS를 연동해 개발한 3D 시각화 패널 플러그인입니다.

InfluxDB의 시계열 데이터를 Grafana에서 조회하고, 선택한 시간 범위에 따라 항공기와 위성의 위치·이동 경로·측정값을 시각화하는 것이 목표입니다. Grafana 플러그인 개발과 데이터 연동, 3D 시각화 기술을 실습하고, 실제 위성 텔레메트리 분석에 활용할 수 있는 기반을 구축했습니다.

## 주요 기능

| 영역 | 기능 |
|---|---|
| 데이터 연동 | Grafana 데이터 소스의 조회 결과를 사용 (InfluxDB Flux 예제 포함) |
| 위성 시각화 | 궤도선, 전체 샘플, 마지막 위치, 자세(roll·pitch·yaw) |
| 측정값 표현 | Grafana Color scheme·Threshold 색상, 범례, Caption, 클릭 시 InfoBox |
| 표시 옵션 | 지도 타일, 2D/3D, 초기 시점, 값에 따른 점 크기, 시간 공백에서 궤도선 분리 |
| 비행기 모드 | 3D 비행기 모델과 비행 경로 |

## 빠른 시작

별도의 데이터나 토큰 없이 예제 위성 데이터로 실행해 볼 수 있습니다.

### 1. 준비물

- Git
- Node.js 24 ([.nvmrc](.nvmrc))
- Docker와 최신 Docker Compose (`docker compose` 명령)
- Linux 또는 WSL2
- WebGL을 지원하는 브라우저와 인터넷 연결 (지도 타일)

> WSL에서 `which npm` 결과가 `/mnt/c/...`이면 Windows용 npm입니다. WSL 안에 Node.js를 설치해 사용하세요.

### 2. 설치와 실행

```bash
git clone https://github.com/junyi04/grafana-cesium-panel.git
cd grafana-cesium-panel
npm ci
npm run build
docker compose up -d --build --wait
```

### 3. 확인

<http://localhost:3000/d/cesium-demo> 를 엽니다. 로그인은 필요 없습니다. 지구본 위에 위성 궤도와 ROLL 범례가 보이면 성공입니다. 처음에는 표시까지 수십 초 걸릴 수 있습니다.

3000번 포트를 이미 사용 중이라면 [포트 변경 방법](docs/DEPLOYMENT.md#포트와-접속-정보-변경)을 참고하세요.

### 4. 종료

```bash
docker compose down
```

대시보드와 데이터는 Docker 볼륨에 남습니다. `docker compose down -v`는 **데이터까지 삭제**합니다.

## 동작 구조

```text
InfluxDB ──> Grafana 쿼리 ──> 데이터 파싱·매칭 ──> CesiumJS 화면
```

## 문서

| 문서 | 이럴 때 보세요 |
|---|---|
| [데이터](docs/DATA.md) | 내 데이터를 연결하거나 Flux 쿼리를 작성할 때 |
| [패널 설정](docs/CONFIGURATION.md) | 패널 옵션과 색상을 설정할 때 |
| [구조](docs/ARCHITECTURE.md) | 코드를 이해하거나 수정할 때 |
| [실행 및 배포](docs/DEPLOYMENT.md) | 서버에 설치하거나 문제를 해결할 때 |
| [개발 참여](CONTRIBUTING.md) | 개발 환경을 준비하고 테스트할 때 |

## 기술 스택

Grafana 13.2 이상 · CesiumJS · React 19 · TypeScript · Webpack · InfluxDB 2(데모) · Docker

## 라이선스

이 저장소의 코드는 [Apache License 2.0](LICENSE)을 따릅니다.

지도는 [OpenStreetMap](https://www.openstreetmap.org/copyright)과 Esri World Imagery를 외부에서 불러오며, 각 제공자의 이용 조건이 적용됩니다.

### 외부 자료

| 파일 | 출처 |
|---|---|
| `data/plane.glb` | [CesiumJS](https://github.com/CesiumGS/cesium/tree/main/Apps/SampleData/models/CesiumAir)의 `Cesium_Air.glb` (Apache License 2.0) |

`demo/satellite.lp.gz`의 위성 위치는 인턴십 중 전달받은 시뮬레이션 데이터(정제본)입니다. `demo/attitude.lp.gz`의 자세 값은 [생성 스크립트](scripts/generate_demo_attitude.py)로 만든 **가상 데이터**이며 실제 위성의 자세가 아닙니다.

비행기 모드는 [CesiumJS Flight Tracker 튜토리얼](https://cesium.com/learn/cesiumjs-learn/cesiumjs-flight-tracker/)을 참고해 구현했습니다.
