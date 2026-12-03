# 패널 설정

패널 메뉴의 **Edit**에서 설정합니다. 데이터 준비는 [데이터](DATA.md)를 참고하세요.

## 처음 설정하기

1. Visualization에서 **Cesium Satellite Viewer**를 선택합니다.
2. Query A(위치)와 Query B(자세)를 추가합니다.
3. **Satellite mode**를 켭니다. 켜야 나머지 옵션이 나타납니다.
4. 대시보드의 시간 범위를 데이터가 있는 구간으로 맞춥니다.

## 패널 옵션

### 모드와 측정값

| 옵션 | 기본값 | 설명 |
|---|---|---|
| Satellite mode | 꺼짐 | 켜면 위성, 끄면 비행기 모드 |
| Sample color by | Roll | 점의 색과 크기에 사용할 값 (Roll / Pitch / Yaw) |

### 샘플 점과 궤도선

| 옵션 | 기본값 | 설명 |
|---|---|---|
| Show sample points | 켜짐 | 샘플 점 표시 |
| Sample point size | 7 | 점 크기 (2~16). `By measurement value`에서는 최소 크기 |
| Point size mode | Fixed size | 고정 크기 또는 측정값에 따른 크기 |
| Maximum point size | 16 | 최대 크기 (2~32). `By measurement value`에서만 나타남 |
| Show trajectory | 켜짐 | 노란 궤도선 표시 |
| Disconnect large gaps | 켜짐 | 시간 공백이 크면 궤도선을 끊음 |
| Maximum gap (seconds) | 15 | 공백이 이 시간을 **초과**하면 끊음 (1~300) |

점 크기는 조회된 데이터의 최솟값~최댓값을 기준으로 합니다. 부호도 반영되므로 -180은 작은 점, 180은 큰 점입니다.

### Caption

| 옵션 | 기본값 | 설명 |
|---|---|---|
| Show caption | 켜짐 | 시각과 자세 값을 점 옆에 표시 |
| Caption target | Last sample | First / Last / Selected. Selected는 **점을 클릭하면** 표시되므로 Show sample points가 필요 |

Caption 설정과 관계없이 점을 클릭하면 상세 정보(InfoBox)가 열립니다. 시각은 모두 UTC입니다.

### 지도와 카메라

| 옵션 | 기본값 | 설명 |
|---|---|---|
| Map tiles | OpenStreetMap | OpenStreetMap 또는 위성 사진(Esri) |
| View mode | 3D Globe | 3D 지구본 또는 2D 지도 |
| Initial focus | All samples | 전체 샘플 또는 마지막 샘플 |
| Initial zoom distance (km) | 1800 | 마지막 샘플에서 위로 떨어진 거리 (200~10000). `Last sample`에서만 나타남 |

## 색상 설정

색상은 Grafana의 기본 설정을 그대로 사용합니다.

| Grafana 설정 | 적용되는 곳 |
|---|---|
| Color scheme | 점 색상, 범례 |
| Thresholds | Color scheme이 `From thresholds`일 때의 색 구간 |
| Min / Max | 범례와 색상 범위 (비우면 데이터 범위) |
| Unit / Decimals | Caption과 InfoBox의 값 |

Threshold의 첫 단계(Base)는 가장 낮은 구간이며, 이후 값은 **작은 값부터** 순서대로 둡니다. 데모의 설정은 다음과 같습니다.

| 범위 | 색 |
|---|---|
| -150 미만 | 초록 |
| -150 이상 0 미만 | 노랑 |
| 0 이상 | 빨강 |

필드마다 다르게 설정하려면 **Overrides → Fields with name**에서 `roll`, `pitch`, `yaw`를 선택합니다.

## 설정 화면

![패널 옵션 (Cesium Satellite Viewer)](images/options1.png)

![패널 옵션 (Standard options)](images/options2.png)
