import { DataFrame, FieldType } from '@grafana/data';
import { AttitudePoint } from '../types';

/** Grafana DataFrame에서 위성 자세 데이터(time, roll, pitch, yaw)를 추출해 시간순으로 정렬한다. */
export const parseAttitudePoints = (series: DataFrame[]): AttitudePoint[] => {
  const points: AttitudePoint[] = [];

  for (const frame of series) {
    const timeField = frame.fields.find((field) => field.type === FieldType.time);
    const rollField = frame.fields.find((field) => field.name === 'roll');
    const pitchField = frame.fields.find((field) => field.name === 'pitch');
    const yawField = frame.fields.find((field) => field.name === 'yaw');

    if (!timeField || !rollField || !pitchField || !yawField) {
      continue;
    }

    for (let i = 0; i < frame.length; i++) {
      const time = Number(timeField.values[i]);
      const roll = Number(rollField.values[i]);
      const pitch = Number(pitchField.values[i]);
      const yaw = Number(yawField.values[i]);

      if ([time, roll, pitch, yaw].every(Number.isFinite)) {
        points.push({ time, roll, pitch, yaw });
      }
    }
  }

  return points.sort((a, b) => a.time - b.time);
};
