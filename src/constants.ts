/** Grafana가 플러그인 정적 파일을 제공하는 경로 */
export const PLUGIN_BASE = '/public/plugins/junyi04-cesium-panel/';

/** 지표면 아래로 묻히지 않도록 적용하는 최소 고도(m) */
export const MIN_HEIGHT_M = 50;

/** 위치 샘플과 자세 샘플을 매칭할 때 허용하는 최대 시간 차(ms) */
export const ATTITUDE_MATCH_MAX_DIFF_MS = 5000;

/** module.ts의 옵션 기본값과 동일하게 유지 */
export const DEFAULTS = {
  colorMetric: 'roll',
  captionTarget: 'last',
  pointSize: 7,
  maxPointSize: 16,
  maxGapSeconds: 15,
  initialZoomKm: 1800,
} as const;
