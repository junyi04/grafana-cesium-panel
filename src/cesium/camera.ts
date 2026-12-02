import { BoundingSphere, Cartesian3, HeadingPitchRange, Matrix4, Viewer } from 'cesium';
import { MIN_HEIGHT_M } from '../constants';
import { FlightPoint, SimpleOptions } from '../types';
import { toCartesian } from './position';

export interface CameraOptions {
  initialFocus: SimpleOptions['initialFocus'];
  initialZoomKm: number;
}

/**
 * 초기 카메라 위치를 설정한다.
 * - last: 마지막 샘플 위에서 initialZoomKm 높이로 내려다봄
 * - 그 외: 모든 샘플이 보이도록 자동 조정
 */
export const setInitialCamera = (viewer: Viewer, flightPoints: FlightPoint[], options: CameraOptions) => {
  if (flightPoints.length === 0) {
    return;
  }

  if (options.initialFocus === 'last') {
    // viewBoundingSphere가 남긴 회전 기준점을 해제한다. (setView는 해제하지 않음)
    viewer.camera.lookAtTransform(Matrix4.IDENTITY);

    const lastPoint = flightPoints[flightPoints.length - 1];

    viewer.camera.setView({
      destination: Cartesian3.fromDegrees(
        lastPoint.longitude,
        lastPoint.latitude,
        Math.max(lastPoint.height, MIN_HEIGHT_M) + options.initialZoomKm * 1000
      ),
    });
    return;
  }

  const bounds = BoundingSphere.fromPoints(flightPoints.map(toCartesian));

  viewer.camera.viewBoundingSphere(bounds, new HeadingPitchRange(0, -Math.PI / 2, 0));
};
