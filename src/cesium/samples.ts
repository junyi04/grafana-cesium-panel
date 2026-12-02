import { Color, Viewer } from 'cesium';
import { Field } from '@grafana/data';
import { AttitudeFormatter, MatchedSample } from '../types';
import { toCartesian } from './position';
import { buildSampleDescription } from './sampleDescription';

export const SAMPLE_ID_PREFIX = 'sample-';

/** 엔티티 id(`sample-3`)에서 샘플 인덱스를 꺼낸다. */
export const parseSampleIndex = (entityId: string | undefined): number | null => {
  const match = /^sample-(\d+)$/.exec(entityId ?? '');

  return match ? Number(match[1]) : null;
};

export interface SamplePointsOptions {
  /** 색상 계산에 사용할 Grafana 필드 (Color scheme / Thresholds) */
  colorField: Field | undefined;
  /** 측정값 → 점 크기 */
  getSize: (value: number | null) => number;
  format: AttitudeFormatter;
}

/** 샘플마다 측정값에 따라 색상과 크기가 정해진 점을 추가한다. */
export const addSamplePoints = (viewer: Viewer, matched: MatchedSample[], options: SamplePointsOptions) => {
  matched.forEach((item, index) => {
    const { sample, attitude, value } = item;

    const grafanaColor = value !== null ? options.colorField?.display?.(value).color : undefined;
    const color = grafanaColor ? Color.fromCssColorString(grafanaColor) : Color.GRAY;

    viewer.entities.add({
      id: `${SAMPLE_ID_PREFIX}${index}`,
      name: `Satellite Sample ${index + 1}`,
      description: buildSampleDescription(item, options.format),
      position: toCartesian(sample),
      point: {
        pixelSize: options.getSize(value),
        color,
        outlineWidth: 0,
      },
      properties: {
        sampleTime: sample.time,
        roll: attitude?.roll ?? null,
        pitch: attitude?.pitch ?? null,
        yaw: attitude?.yaw ?? null,
      },
    });
  });
};
