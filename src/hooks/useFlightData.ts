import { useMemo } from 'react';
import { DataFrame } from '@grafana/data';
import { buildLegendGradient, computeColorRange } from '../data/colorRange';
import { createAttitudeFormatter, findField } from '../data/fields';
import { matchSamples } from '../data/matchSamples';
import { parseAttitudePoints } from '../data/parseAttitudePoints';
import { parseFlightPoints } from '../data/parseFlightPoints';
import { AttitudeMetric } from '../types';

/** Grafana 데이터를 파싱하고, 시각화에 필요한 파생 값을 한 번씩만 계산한다. */
export const useFlightData = (series: DataFrame[], metric: AttitudeMetric) => {
  const flightPoints = useMemo(() => parseFlightPoints(series), [series]);
  const attitudePoints = useMemo(() => parseAttitudePoints(series), [series]);
  const format = useMemo(() => createAttitudeFormatter(series), [series]);
  const metricField = useMemo(() => findField(series, metric), [series, metric]);

  const matchedSamples = useMemo(
    () => matchSamples(flightPoints, attitudePoints, metric),
    [flightPoints, attitudePoints, metric]
  );

  const colorRange = useMemo(() => computeColorRange(matchedSamples, metricField), [matchedSamples, metricField]);
  const legendGradient = useMemo(() => buildLegendGradient(metricField, colorRange), [metricField, colorRange]);

  return { flightPoints, matchedSamples, metricField, format, colorRange, legendGradient };
};
