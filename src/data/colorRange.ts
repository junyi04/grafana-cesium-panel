import { Field } from '@grafana/data';
import { ColorRange, MatchedSample } from '../types';
import { getExtent, getFiniteValues } from './matchSamples';

const LEGEND_STEPS = 64;

const isFiniteNumber = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value);

/**
 * 색상 범위를 계산한다.
 * Grafana Standard options의 Min / Max가 지정되어 있으면 우선 적용하고, 없으면 데이터 범위를 사용한다.
 */
export const computeColorRange = (matched: MatchedSample[], field: Field | undefined): ColorRange | null => {
  const extent = getExtent(getFiniteValues(matched));

  if (!extent) {
    return null;
  }

  const configuredMin = field?.config.min;
  const configuredMax = field?.config.max;

  const min = isFiniteNumber(configuredMin) ? configuredMin : extent.min;
  const max = isFiniteNumber(configuredMax) ? configuredMax : extent.max;

  if (min >= max) {
    return null;
  }

  return { min, max, dataMin: extent.min, dataMax: extent.max };
};

/** Grafana Color scheme으로 범례용 CSS linear-gradient를 만든다. */
export const buildLegendGradient = (field: Field | undefined, range: ColorRange | null): string | null => {
  if (!range || !field?.display) {
    return null;
  }

  const { min, max } = range;
  const stops: string[] = [];

  for (let i = 0; i < LEGEND_STEPS; i++) {
    const startPercent = (i / LEGEND_STEPS) * 100;
    const endPercent = ((i + 1) / LEGEND_STEPS) * 100;
    const value = min + ((i + 0.5) / LEGEND_STEPS) * (max - min);
    const color = field.display(value).color;

    if (!color) {
      return null;
    }

    stops.push(`${color} ${startPercent}%`, `${color} ${endPercent}%`);
  }

  return `linear-gradient(to right, ${stops.join(', ')})`;
};
