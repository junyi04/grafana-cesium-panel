# 구조

## 파일 구조

주요 파일만 표시합니다.

```text
.
├── src/                              플러그인 소스
│   ├── module.ts                     진입점, 패널 옵션 정의
│   ├── plugin.json                   플러그인 ID, 이름, 지원 버전
│   ├── types.ts                      공통 타입
│   ├── constants.ts                  상수, 옵션 기본값
│   ├── testIds.ts                    e2e 테스트용 식별자
│   ├── components/                   React 화면
│   │   ├── SimplePanel.tsx           패널 (전체 흐름을 조율)
│   │   └── ColorLegend.tsx           색상 범례
│   ├── hooks/                        React 훅
│   │   ├── useFlightData.ts          데이터 파싱과 파생 값 계산
│   │   ├── useCesiumViewer.ts        Viewer 생성·크기 조정·제거
│   │   ├── useInitialCamera.ts       초기 카메라를 적용할 시점 결정
│   │   └── useInitialCamera.test.ts  단위 테스트
│   ├── data/                         데이터 계산 (Cesium에 의존하지 않음)
│   │   ├── parseFlightPoints.ts      위치 추출
│   │   ├── parseAttitudePoints.ts    자세 추출
│   │   ├── findNearestAttitude.ts    가장 가까운 시각의 자세 검색
│   │   ├── matchSamples.ts           위치와 자세 연결
│   │   ├── fields.ts                 필드 검색, 값 포맷
│   │   ├── colorRange.ts             색상 범위, 범례 그라데이션
│   │   ├── pointSize.ts              측정값 → 점 크기
│   │   ├── splitSegments.ts          시간 공백으로 구간 나누기
│   │   └── data.test.ts              단위 테스트
│   ├── cesium/                       Cesium 화면 그리기
│   │   ├── createViewer.ts           Viewer와 지도 타일
│   │   ├── scene.ts                  아래 요소를 모아 그림
│   │   ├── clock.ts                  시계
│   │   ├── trajectory.ts             궤도선, 시간별 위치
│   │   ├── samples.ts                샘플 점
│   │   ├── caption.ts                Caption
│   │   ├── sampleDescription.ts      Caption·InfoBox 문구
│   │   ├── satellite.ts              위성
│   │   ├── aircraft.ts               비행기
│   │   ├── camera.ts                 초기 카메라
│   │   ├── position.ts               경위도 → Cesium 좌표
│   │   ├── camera.test.ts            단위 테스트
│   │   └── scene.test.ts             단위 테스트
│   └── img/                          로고
├── data/                             비행기 3D 모델
├── demo/                             데모 데이터, InfluxDB 적재 스크립트
├── provisioning/                     데이터 소스와 대시보드 자동 등록
├── scripts/                          원본 텔레메트리 추출, 데모 자세 생성 (Python)
├── tests/                            e2e 테스트
├── docs/                             문서
├── .config/                          Grafana 도구가 관리 (수정 금지)
├── webpack.config.ts                 빌드 설정 확장
└── docker-compose.yaml               Grafana + InfluxDB 데모 환경
```

`data/`와 `src/data/`는 다릅니다. 루트의 `data/`는 **파일**, `src/data/`는 **계산 코드**입니다.

## 데이터 흐름

데이터가 어떤 형태로 바뀌는지 나타냅니다. 괄호 안은 담당 파일입니다.

```text
InfluxDB
   │  Flux 쿼리
   ▼
Grafana DataFrame[]
   │
   ├─ 위치 → FlightPoint[]   (data/parseFlightPoints)
   └─ 자세 → AttitudePoint[] (data/parseAttitudePoints)
   │
   ▼  각 위치에 5초 이내의 가장 가까운 자세를 연결
MatchedSample[]              (data/matchSamples, findNearestAttitude)
   │
   ├─ 색상 범위·범례         (data/colorRange)  → ColorLegend
   ├─ 점 크기                (data/pointSize)   → 샘플 점
   └─ 값 포맷                (data/fields)      → Caption, InfoBox
```

- 궤도선, 카메라, 시계, 위성·비행기의 위치에는 자세와 관계없이 `FlightPoint[]`를 사용합니다.
- 점의 **색**은 `cesium/samples.ts`에서 Grafana의 `field.display()`로 정합니다.

## 호출 관계

`SimplePanel`이 훅으로 데이터와 Viewer를 준비한 뒤, Cesium 함수에 넘겨 화면을 그립니다. 폴더의 포함 관계가 **아니라** 어떤 파일이 어떤 파일을 사용하는지를 나타냅니다.

| 순서 | `SimplePanel.tsx`가 호출 | 그 안에서 사용 |
|---|---|---|
| 1 | `hooks/useFlightData` | `data/`의 `parseFlightPoints`, `parseAttitudePoints`, `matchSamples`, `fields`, `colorRange` |
| 2 | `hooks/useCesiumViewer` | `cesium/createViewer` |
| 3 | `cesium/scene` | `cesium/`의 `clock`, `trajectory`, `samples`, `caption`, `satellite`, `aircraft`와 `data/pointSize` |
| 4 | `hooks/useInitialCamera` (위성 모드에서만 동작) | `cesium/camera` |
| 5 | `components/ColorLegend` (위성 모드만) | 없음 |

- `cesium/trajectory`는 `data/splitSegments`로 궤도선을 나눕니다.
- `cesium/samples`와 `cesium/caption`은 `cesium/sampleDescription`의 문구를 사용합니다.
- 의존 방향은 `components → hooks → cesium, data`, `components → cesium`, `cesium → data`입니다. `data`는 다른 폴더를 참조하지 않습니다.

## 무엇을 고치려면 어디를 보나

| 하고 싶은 일 | 파일 |
|---|---|
| 패널 옵션 추가 | `src/types.ts` → `src/module.ts` → 사용하는 곳 |
| 필드 이름·유효성 변경 | `src/data/parseFlightPoints.ts`, `parseAttitudePoints.ts` |
| 위치와 자세의 매칭 허용 시간 | `src/constants.ts`의 `ATTITUDE_MATCH_MAX_DIFF_MS` |
| 색상 범위·범례 계산 | `src/data/colorRange.ts` |
| 범례 모양 | `src/components/ColorLegend.tsx` |
| 점 크기 | `src/data/pointSize.ts` |
| 궤도선과 분리 | `src/cesium/trajectory.ts`, `src/data/splitSegments.ts` |
| Caption·InfoBox 문구 | `src/cesium/sampleDescription.ts` |
| Caption 위치·선택 동작 | `src/cesium/caption.ts` |
| 지도 타일, Viewer 버튼 | `src/cesium/createViewer.ts` |
| 초기 카메라 위치, 적용 시점 | `src/cesium/camera.ts`, `src/hooks/useInitialCamera.ts` |
| 위성·비행기 모양 | `src/cesium/satellite.ts`, `aircraft.ts` |
| 정적 파일 복사, Cesium 경로 | `webpack.config.ts`, `src/constants.ts`의 `PLUGIN_BASE` |

### 예: roll·pitch·yaw 외의 측정값 추가

1. `src/types.ts`의 `AttitudeMetric`과 `AttitudePoint`에 추가
2. `src/data/parseAttitudePoints.ts`에서 필드 읽기
3. `src/data/fields.ts`의 `createAttitudeFormatter`에 추가
4. `src/module.ts`의 `colorMetric` 선택지에 추가
5. 필요하면 `src/cesium/sampleDescription.ts`에 표시
6. `src/data/data.test.ts`에 테스트 추가

## 핵심 설계

- **Viewer 재사용:** Viewer 생성은 무거우므로 지도 타일, 2D/3D, 표시 가능한 데이터의 유무가 바뀔 때만 다시 만듭니다. 그 밖의 변경은 엔티티만 다시 그립니다.
- **정리 함수:** `renderFlightScene`은 정리 함수를 반환합니다. 이벤트를 새로 등록하면 여기에서 해제되도록 해야 합니다.
- **색상:** 직접 계산하지 않고 Grafana의 `field.display()`를 사용합니다.
- **카메라:** 자동 새로고침으로 데이터만 바뀌면 사용자가 움직인 시점을 유지합니다. Viewer, 카메라 옵션, 시간 범위가 바뀔 때만 초기 위치로 이동합니다.
- **시계:** 애니메이션을 재생하지 않고 마지막 시각에 고정합니다.
- **Cesium 정적 파일:** Workers·Assets 등을 `dist/cesium`으로 복사하고 `CESIUM_BASE_URL`로 위치를 알립니다.
- **기본값:** `src/constants.ts`의 `DEFAULTS`와 `src/module.ts`의 `defaultValue`를 함께 수정해야 합니다.

## 주요 설계 결정

**1. 애니메이션 대신 정적 샘플 시각화**

초기에는 Cesium 타임라인으로 위성의 이동을 재생했지만, 한 번에 한 시점의 상태만 볼 수 있다는 한계가 있었습니다. 그래서 선택한 시간 범위의 전체 샘플을 궤도 위에 표시하고, 각 위치의 측정값을 색상과 Caption으로 나타내도록 바꿨습니다.

**2. 지도 타일 선택**

Cesium ion 토큰 없이 로컬에서 바로 실행할 수 있도록 OpenStreetMap과 Esri World Imagery를 사용합니다. 패널 옵션에서 지도 배경을 바꿀 수 있습니다.

**3. Grafana 기본 옵션 활용**

색상과 임계값을 Cesium에서 따로 관리하지 않고 Grafana Standard options의 Color scheme, Thresholds, Min/Max, Unit 등을 그대로 사용해, 다른 Grafana 패널과 같은 방식으로 설정할 수 있게 했습니다.

**4. 대량 데이터 처리**

장시간 데이터는 쿼리에서 `aggregateWindow`와 `limit`으로 점 개수를 조절합니다. 샘플 사이의 시간 공백이 크면 궤도선을 끊어 떨어진 구간이 잘못 이어지지 않게 했고, 측정값에 따라 점 크기를 바꿔 값의 차이를 쉽게 구분할 수 있게 했습니다.

## 알려진 제약

- 위성 **한 기**의 궤적만 표시합니다. 여러 위성이 섞이면 하나의 궤적으로 이어집니다.
- 대시보드 변수로 위성을 바꾸면 카메라가 자동으로 이동하지 않습니다.
- Caption target이 `Selected`이면 클릭할 점이 필요하므로 `Show sample points`를 켜야 합니다.
- 범례의 단위와 소수점은 `°`와 두 자리로 고정되어 있습니다.
- 정적 파일 경로가 `/public/plugins/...`로 고정되어, 하위 경로(예: `/grafana/`)로 서비스하는 Grafana에서는 파일을 찾지 못할 수 있습니다.
- 지구본 위의 그림(궤도선, 점, 색)은 자동 테스트로 검증하지 않으므로 데모 화면에서 확인해야 합니다.

## 향후 개선 계획

| 우선순위 | 개선 항목 | 주요 내용 |
|---|---|---|
| 높음 | 렌더링 성능 최적화 | 샘플 점을 Entity 대신 PointPrimitiveCollection으로 그리고, 데이터가 바뀌면 전체가 아닌 바뀐 부분만 다시 그리기 |
| 높음 | 다중 위성 지원 | 위성 ID별 궤도 및 측정값 동시 시각화 |
| 중간 | 실시간 데이터 | Grafana Live 등 스트리밍 데이터를 받아 새 샘플을 바로 추가 |
| 중간 | Measurement 확장 | Roll·Pitch·Yaw 외 다양한 텔레메트리 필드 지원 |
| 낮음 | 분석 UX 개선 | 샘플 필터링, 범례 및 상세 정보 인터페이스 개선 |
