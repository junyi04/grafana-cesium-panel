import { Cartesian3 } from 'cesium';
import { MIN_HEIGHT_M } from '../constants';
import { FlightPoint } from '../types';

/** 위치 샘플을 Cesium 좌표로 변환한다. (최소 고도 적용) */
export const toCartesian = (point: FlightPoint): Cartesian3 =>
  Cartesian3.fromDegrees(point.longitude, point.latitude, Math.max(point.height, MIN_HEIGHT_M));
