import { ATTITUDE_MATCH_MAX_DIFF_MS } from '../constants';
import { AttitudePoint } from '../types';

/**
 * 시간순 정렬된 자세 데이터에서 주어진 시각과 가장 가까운 샘플을 이진 탐색으로 찾는다.
 * 시간 차가 maxDifference(ms)를 넘으면 null을 반환한다.
 */
export const findNearestAttitude = (
  time: number,
  points: AttitudePoint[],
  maxDifference = ATTITUDE_MATCH_MAX_DIFF_MS
): AttitudePoint | null => {
  if (points.length === 0) {
    return null;
  }

  let left = 0;
  let right = points.length;

  while (left < right) {
    const mid = Math.floor((left + right) / 2);

    if (points[mid].time < time) {
      left = mid + 1;
    } else {
      right = mid;
    }
  }

  const candidates = [points[left - 1], points[left]].filter((p): p is AttitudePoint => p !== undefined);

  let nearest: AttitudePoint | null = null;

  for (const point of candidates) {
    if (!nearest || Math.abs(point.time - time) < Math.abs(nearest.time - time)) {
      nearest = point;
    }
  }

  if (!nearest || Math.abs(nearest.time - time) > maxDifference) {
    return null;
  }

  return nearest;
};
