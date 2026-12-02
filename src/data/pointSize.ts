import { MatchedSample } from '../types';
import { getExtent, getFiniteValues } from './matchSamples';

export interface PointSizeOptions {
  mode: 'fixed' | 'byValue';
  baseSize: number;
  maxSize: number;
}

/**
 * 측정값을 점 크기로 변환하는 함수를 만든다.
 * byValue 모드에서는 데이터 최소~최대값을 baseSize~maxSize로 선형 매핑한다.
 */
export const createPointSizer = (matched: MatchedSample[], options: PointSizeOptions) => {
  const { min, max } = getExtent(getFiniteValues(matched)) ?? { min: 0, max: 1 };
  const baseSize = options.baseSize;
  const maxSize = Math.max(baseSize, options.maxSize);

  return (value: number | null): number => {
    if (options.mode !== 'byValue' || value === null) {
      return baseSize;
    }

    const ratio = max === min ? 0 : Math.max(0, Math.min(1, (value - min) / (max - min)));

    return baseSize + ratio * (maxSize - baseSize);
  };
};
