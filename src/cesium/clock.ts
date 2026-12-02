import { ClockRange, JulianDate, Viewer } from 'cesium';
import { FlightPoint } from '../types';

/**
 * 데이터 시간 범위로 Viewer 시계를 설정한다.
 * 재생은 하지 않고 마지막 시각에 고정해, 위성/비행기가 최신 위치에 표시되도록 한다.
 */
export const configureClock = (viewer: Viewer, flightPoints: FlightPoint[]) => {
  const start = JulianDate.fromDate(new Date(flightPoints[0].time));
  const stop = JulianDate.fromDate(new Date(flightPoints[flightPoints.length - 1].time));

  viewer.clock.startTime = start;
  viewer.clock.stopTime = stop;
  viewer.clock.currentTime = stop.clone();
  viewer.clock.clockRange = ClockRange.CLAMPED;
  viewer.clock.shouldAnimate = false;
};
