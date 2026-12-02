export type AttitudeMetric = 'roll' | 'pitch' | 'yaw';

export interface SimpleOptions {
  showSatellite?: boolean;
  colorMetric?: AttitudeMetric;
  captionTarget?: 'first' | 'last' | 'selected';

  pointSize?: number;
  showTrajectory?: boolean;
  showSamples?: boolean;
  showCaption?: boolean;

  mapTiles?: 'osm' | 'satellite';
  viewMode?: '2d' | '3d';
  initialFocus?: 'last' | 'all';
  initialZoomKm?: number;

  pointSizeMode?: 'fixed' | 'byValue';
  maxPointSize?: number;
  breakOnGap?: boolean;
  maxGapSeconds?: number;
}

/** 시각(ms)별 위치 샘플 */
export interface FlightPoint {
  time: number;
  longitude: number;
  latitude: number;
  height: number;
}

/** 시각(ms)별 위성 자세 샘플 */
export interface AttitudePoint {
  time: number;
  roll: number;
  pitch: number;
  yaw: number;
}

/** 위치 샘플 + 가장 가까운 자세 데이터 + 선택된 측정값 */
export interface MatchedSample {
  sample: FlightPoint;
  attitude: AttitudePoint | null;
  value: number | null;
}

/** 색상/범례에 사용할 값 범위 */
export interface ColorRange {
  min: number;
  max: number;
  dataMin: number;
  dataMax: number;
}

/** 측정값을 Grafana Standard options 형식의 문자열로 변환 */
export type AttitudeFormatter = (metric: AttitudeMetric, value: number | undefined) => string;
