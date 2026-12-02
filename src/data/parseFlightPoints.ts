import { DataFrame, FieldType } from '@grafana/data';
import { FlightPoint } from '../types';

const findFieldIgnoreCase = (frame: DataFrame, name: string) =>
  frame.fields.find((field) => field.name.toLowerCase() === name);

/**
 * Grafana DataFrame에서 비행 좌표(time, longitude, latitude, height)를 추출한다.
 * 잘못된 값은 버리고, 시간순 정렬 후 같은 시각의 중복을 제거한다.
 */
export const parseFlightPoints = (series: DataFrame[]): FlightPoint[] => {
  const points: FlightPoint[] = [];

  for (const frame of series) {
    const timeField = frame.fields.find((field) => field.type === FieldType.time);
    const lonField = findFieldIgnoreCase(frame, 'longitude');
    const latField = findFieldIgnoreCase(frame, 'latitude');
    const heightField = findFieldIgnoreCase(frame, 'height');

    if (!timeField || !lonField || !latField || !heightField) {
      continue;
    }

    for (let i = 0; i < frame.length; i++) {
      const time = Number(timeField.values[i]);
      const longitude = Number(lonField.values[i]);
      const latitude = Number(latField.values[i]);
      const height = Number(heightField.values[i]);

      if (![time, longitude, latitude, height].every(Number.isFinite)) {
        continue;
      }

      if (longitude < -180 || longitude > 180 || latitude < -90 || latitude > 90) {
        continue;
      }

      points.push({ time, longitude, latitude, height });
    }
  }

  points.sort((a, b) => a.time - b.time);

  return points.filter((point, index) => index === 0 || point.time !== points[index - 1].time);
};
