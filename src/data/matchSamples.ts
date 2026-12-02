import { AttitudeMetric, AttitudePoint, FlightPoint, MatchedSample } from '../types';
import { findNearestAttitude } from './findNearestAttitude';

/** 각 위치 샘플에 가장 가까운 자세 데이터와 선택된 측정값을 연결한다. */
export const matchSamples = (
  flightPoints: FlightPoint[],
  attitudePoints: AttitudePoint[],
  metric: AttitudeMetric
): MatchedSample[] =>
  flightPoints.map((sample) => {
    const attitude = findNearestAttitude(sample.time, attitudePoints);

    return {
      sample,
      attitude,
      value: attitude ? attitude[metric] : null,
    };
  });

/** 매칭된 샘플의 측정값 중 유효한 숫자만 모은다. */
export const getFiniteValues = (matched: MatchedSample[]): number[] =>
  matched.map((item) => item.value).filter((value): value is number => value !== null && Number.isFinite(value));

/** 스프레드 연산자 없이 최소/최대값을 구한다. (샘플이 많아도 스택 오버플로 없음) */
export const getExtent = (values: number[]): { min: number; max: number } | null => {
  if (values.length === 0) {
    return null;
  }

  let min = Infinity;
  let max = -Infinity;

  for (const value of values) {
    if (value < min) {
      min = value;
    }
    if (value > max) {
      max = value;
    }
  }

  return { min, max };
};
