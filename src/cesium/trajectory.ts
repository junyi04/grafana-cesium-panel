import { Cartesian3, Color, ExtrapolationType, JulianDate, SampledPositionProperty, Viewer } from 'cesium';
import { splitSegments } from '../data/splitSegments';
import { FlightPoint } from '../types';
import { toCartesian } from './position';

/** 시간에 따라 위치가 바뀌는 Cesium 위치 속성을 만든다. (범위 밖에서는 처음/마지막 위치 유지) */
export const createSampledPosition = (flightPoints: FlightPoint[]): SampledPositionProperty => {
  const samples = new SampledPositionProperty();

  samples.backwardExtrapolationType = ExtrapolationType.HOLD;
  samples.forwardExtrapolationType = ExtrapolationType.HOLD;

  for (const point of flightPoints) {
    samples.addSample(JulianDate.fromDate(new Date(point.time)), toCartesian(point));
  }

  return samples;
};

export interface TrajectoryOptions {
  show: boolean;
  /** 이 시간(ms)보다 긴 공백이 있으면 선을 끊는다. Infinity면 끊지 않는다. */
  maxGapMs: number;
}

/** 시간 공백 기준으로 구간을 나눠 각 구간을 독립적인 Polyline으로 추가한다. */
export const addTrajectory = (viewer: Viewer, flightPoints: FlightPoint[], options: TrajectoryOptions) => {
  const segments = splitSegments(flightPoints, options.maxGapMs);

  segments.forEach((segment, index) => {
    if (segment.length < 2) {
      return;
    }

    const positions: Cartesian3[] = segment.map(toCartesian);

    viewer.entities.add({
      name: `Trajectory ${index + 1}`,
      show: options.show,
      polyline: {
        positions,
        width: 3,
        material: Color.YELLOW,
      },
    });
  });
};
