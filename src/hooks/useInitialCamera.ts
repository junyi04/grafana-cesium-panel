import { useEffect, useRef } from 'react';
import { Viewer } from 'cesium';
import { LoadingState, PanelData } from '@grafana/data';
import { CameraOptions, setInitialCamera } from '../cesium/camera';
import { FlightPoint } from '../types';

interface UseInitialCameraParams extends CameraOptions {
  viewer: Viewer | null;
  /** false면 카메라를 건드리지 않는다. (비행기 모드는 trackedEntity가 따라감) */
  enabled: boolean;
  data: PanelData;
  flightPoints: FlightPoint[];
}

/**
 * 초기 카메라를 적용한다. 자동 새로고침으로 데이터만 바뀌면 사용자가 움직인 시점을 유지하고,
 * Viewer·카메라 옵션·대시보드 시간 범위 선택이 바뀌었을 때만 다시 적용한다.
 */
export const useInitialCamera = ({
  viewer,
  enabled,
  data,
  flightPoints,
  initialFocus,
  initialZoomKm,
}: UseInitialCameraParams) => {
  const applied = useRef<{ viewer: Viewer; key: string } | null>(null);
  const { state, timeRange } = data;

  // 상대 범위(now-6h)는 문자열 그대로라서 새로고침해도 key가 바뀌지 않는다.
  const { from, to } = timeRange.raw;
  const key = [from.valueOf(), to.valueOf(), initialFocus, initialZoomKm].join('|');

  useEffect(() => {
    if (!viewer || !enabled) {
      applied.current = null;
      return;
    }

    // 조회 중에는 이전 데이터가 남아 있으므로 새 데이터가 올 때까지 기다린다.
    if (state === LoadingState.Loading) {
      return;
    }

    if (applied.current?.viewer === viewer && applied.current.key === key) {
      return;
    }

    setInitialCamera(viewer, flightPoints, { initialFocus, initialZoomKm });
    applied.current = { viewer, key };
  }, [viewer, enabled, state, key, flightPoints, initialFocus, initialZoomKm]);
};
