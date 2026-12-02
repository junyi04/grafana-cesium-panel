# 실행 및 배포

## 로컬 데모 환경

실행 순서는 [README](../README.md#빠른-시작)를 참고하세요.

| 서비스 | 주소 | 내용 |
|---|---|---|
| Grafana | <http://localhost:3000> | 로그인 없이 관리자 권한 |
| InfluxDB | <http://localhost:8087> | 내 컴퓨터에서만 접속 가능 |

> ⚠️ 로그인 없는 관리자 권한과 공개된 기본 비밀번호를 쓰는 **개발용 구성**입니다. 외부에 공개되는 서버에서 그대로 실행하지 마세요. Grafana 포트는 같은 네트워크의 다른 기기에서도 접속될 수 있습니다.

### 포트와 접속 정보 변경

```bash
cp .env.example .env
```

`.env`를 수정한 뒤 `docker compose up -d --wait`를 다시 실행합니다.

| 변수 | 기본값 | 설명 |
|---|---|---|
| `GRAFANA_PORT` | 3000 | Grafana 포트 |
| `INFLUX_PORT` | 8087 | InfluxDB 포트 |
| `INFLUX_ORG` | cesium-demo | InfluxDB 조직 |
| `INFLUX_USERNAME` | admin | InfluxDB 관리자 |
| `INFLUX_PASSWORD` | cesium-demo-password | InfluxDB 비밀번호 |
| `INFLUX_TOKEN` | cesium-demo-token | API 토큰 |

포트를 제외한 `INFLUX_*` 값은 **InfluxDB 볼륨을 처음 만들 때만** 적용됩니다. `.env`는 Git에 올리지 않습니다.

### 자주 쓰는 명령

| 할 일 | 명령 |
|---|---|
| 상태 확인 | `docker compose ps` |
| 로그 보기 | `docker compose logs -f grafana` |
| 종료 (데이터 유지) | `docker compose down` |
| 초기화 (**데이터 삭제**) | `docker compose down -v` |

데모 대시보드를 화면에서 수정한 뒤 저장소에도 반영하려면, JSON으로 내보내 `provisioning/dashboards/cesium-demo.json`을 교체하세요.

## 다른 Grafana 서버에 설치

Grafana **13.2.0 이상**이 필요합니다.

1. 빌드하고 압축합니다. `zip`이 없으면 먼저 설치하세요.

   ```bash
   npm ci
   npm run build
   cp -r dist local-cesium-panel
   zip -r local-cesium-panel.zip local-cesium-panel
   rm -r local-cesium-panel
   ```

2. 서버의 플러그인 폴더(기본 `/var/lib/grafana/plugins`)에 압축을 풉니다.

3. 아직 서명되지 않은 플러그인이므로 Grafana 설정에서 허용합니다. **신뢰하는 서버에서만** 사용하세요.

   ```ini
   [plugins]
   allow_loading_unsigned_plugins = local-cesium-panel
   ```

   환경변수로는 `GF_PLUGINS_ALLOW_LOADING_UNSIGNED_PLUGINS=local-cesium-panel`입니다.

4. Grafana를 재시작합니다.

5. InfluxDB 데이터 소스를 추가합니다.

   | 항목 | 값 |
   |---|---|
   | Query language | Flux |
   | URL | **Grafana 서버에서** 접근할 수 있는 InfluxDB 주소 |
   | Organization, Default bucket | InfluxDB의 조직과 bucket |
   | Token | 해당 bucket의 **읽기 권한만** 있는 토큰 |

6. [데이터](DATA.md)와 [패널 설정](CONFIGURATION.md)에 따라 패널을 만듭니다.

지도를 보려면 브라우저에서 `tile.openstreetmap.org`와 `services.arcgisonline.com`에 접속할 수 있어야 합니다. 플러그인을 갱신하거나 `plugin.json`을 바꾼 뒤에는 **Grafana를 재시작**하세요.

<!--
████████████████████████████████████████████████████████████
✏️ TODO(나중에) #8: 플러그인 ID 확정 후 수정
   이 문서의 local-cesium-panel 을 최종 ID로 바꾸고,
   카탈로그에 등록되면 설치 방법에 카탈로그 링크 추가하기
████████████████████████████████████████████████████████████
-->

## 문제 해결

| 증상 | 확인할 것 |
|---|---|
| `No data` | 시간 범위, 쿼리 결과 |
| `At least two valid positions...` | 필드 이름, `pivot` 여부, 유효한 위치가 2개 이상인지 |
| 궤도선만 있고 범례가 없음 | Satellite mode, Query B, `roll`·`pitch`·`yaw` 이름 |
| 점이 회색 | Query B의 결과, 위치와 자세의 시간 차가 5초 이내인지 |
| 궤도의 일부만 보임 | Query A의 `limit(n: 1000)` |
| 궤도선이 없거나 자주 끊김 | `Maximum gap`을 데이터 간격보다 크게 설정 |
| 범례만 없음 | Min이 Max보다 작은지, 값이 모두 같지는 않은지 |
| Caption이 없음 | Show caption이 켜져 있는지, Selected라면 점을 켜고 클릭했는지 |
| 지구본은 있지만 지도가 없음 | 인터넷 연결, 방화벽, 브라우저 콘솔 |
| 패널 플러그인을 찾을 수 없음 | `dist` 빌드 여부, 서명 허용 설정, Grafana 재시작 |
| InfluxDB `unauthorized` | 볼륨을 만든 뒤 토큰을 바꿨는지 |
| 포트가 이미 사용 중 | `.env`에서 포트 변경 |
| npm에서 UNC 경로 오류 | WSL에서 Windows npm을 쓰고 있음. WSL 안에 Node.js 설치 |
| 배포용 빌드가 개발용으로 바뀜 | `npm run dev`를 종료하고 다시 빌드 |
| 설치 중 `ERESOLVE` 경고 | 하위 패키지의 peer 버전 경고. `npm ci`가 완료되면 무시 가능 |

## 주요 문제 및 해결 방법

| 문제 | 원인 | 해결 방법 |
|---|---|---|
| Docker에서 Grafana 실행 실패 | 기존 Grafana와 포트 충돌 | 기존 서비스와 분리하여 포트 3001 사용 |
| Docker에서 InfluxDB 접속 실패 | WSL과 Docker의 네트워크 환경 차이 | WSL IP를 확인하고 Grafana 데이터 소스 URL 수정 |
| InfluxDB `unauthorized` 오류 | API Token 인증 또는 Bucket 접근 권한 문제 | Read/Write 권한을 확인하고 Grafana 데이터 소스의 Token 갱신 |
| Cesium 모델이 표시되지 않음 | 3D 모델 파일 누락 및 정적 리소스 경로 문제 | GLB 파일을 준비하고 Webpack 빌드에 포함 |
| 위성 데이터가 조회되지 않음 | Grafana 시간 범위와 실제 데이터 타임스탬프 불일치 | 데이터 기록 시각에 맞춰 Time Window 설정 |
| 긴 시간 구간 조회 시 데이터 잘림 | Grafana 조회 결과에 데이터 포인트가 과도하게 포함됨 | Flux `aggregateWindow()`로 샘플링 및 조회 범위 조절 |
| 위성 자세값이 표시되지 않음 | 위치와 자세 데이터의 타임스탬프 차이 또는 Query 설정 문제 | Query A/B를 분리하고 가장 가까운 시각의 샘플 매칭 |
| Cesium InfoBox 글자가 보이지 않음 | InfoBox 배경과 텍스트 색상이 유사함 | Description HTML에 글자색과 배경색 명시 |
| 샘플 점이 멀리서 하얗게 보임 | 각 점에 설정된 흰색 외곽선이 겹쳐 보임 | Cesium Point의 `outlineWidth`를 0으로 변경 |
| Grafana 색상과 Cesium 범례 불일치 | Cesium에서 색상을 별도로 계산함 | Grafana `field.display()`의 색상값을 활용하여 점과 범례에 동일하게 적용 |
