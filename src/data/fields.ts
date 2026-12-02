import { DataFrame, Field } from '@grafana/data';
import { AttitudeFormatter, AttitudeMetric } from '../types';

/** 모든 프레임에서 이름이 일치하는 첫 번째 필드를 찾는다. */
export const findField = (series: DataFrame[], name: string): Field | undefined => {
  for (const frame of series) {
    const field = frame.fields.find((f) => f.name === name);

    if (field) {
      return field;
    }
  }

  return undefined;
};

/** Grafana Standard options(단위, 소수점 등)를 적용해 값을 문자열로 변환한다. */
export const formatFieldValue = (field: Field | undefined, value: number | undefined): string => {
  if (value === undefined || !Number.isFinite(value)) {
    return 'No data';
  }

  if (field?.display) {
    const result = field.display(value);

    return `${result.prefix ?? ''}${result.text}${result.suffix ?? ''}`;
  }

  return `${value.toFixed(2)}°`;
};

/** roll / pitch / yaw 필드를 미리 찾아두고 재사용하는 포맷터를 만든다. */
export const createAttitudeFormatter = (series: DataFrame[]): AttitudeFormatter => {
  const fields: Record<AttitudeMetric, Field | undefined> = {
    roll: findField(series, 'roll'),
    pitch: findField(series, 'pitch'),
    yaw: findField(series, 'yaw'),
  };

  return (metric, value) => formatFieldValue(fields[metric], value);
};
