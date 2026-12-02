/**
 * 인접한 두 항목의 시간 차가 maxGapMs를 넘으면 구간을 나눈다.
 * maxGapMs가 Infinity면 하나의 구간으로 반환한다.
 */
export const splitSegments = <T extends { time: number }>(items: T[], maxGapMs: number): T[][] => {
  const segments: T[][] = [];
  let current: T[] = [];

  items.forEach((item, index) => {
    const previous = items[index - 1];

    if (previous !== undefined && item.time - previous.time > maxGapMs && current.length > 0) {
      segments.push(current);
      current = [];
    }

    current.push(item);
  });

  if (current.length > 0) {
    segments.push(current);
  }

  return segments;
};
