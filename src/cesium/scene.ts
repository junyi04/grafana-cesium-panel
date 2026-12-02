import { Field } from '@grafana/data';
import { Viewer } from 'cesium';
import { DEFAULTS } from '../constants';
import { createPointSizer } from '../data/pointSize';
import { AttitudeFormatter, FlightPoint, MatchedSample, SimpleOptions } from '../types';
import { addAircraft } from './aircraft';
import { addCaption } from './caption';
import { configureClock } from './clock';
import { addSamplePoints } from './samples';
import { addSatellite } from './satellite';
import { addTrajectory, createSampledPosition } from './trajectory';

export interface SceneData {
  flightPoints: FlightPoint[];
  matchedSamples: MatchedSample[];
  metricField: Field | undefined;
  format: AttitudeFormatter;
}

export type SceneOptions = Pick<
  SimpleOptions,
  | 'showSatellite'
  | 'showTrajectory'
  | 'showSamples'
  | 'showCaption'
  | 'captionTarget'
  | 'pointSize'
  | 'pointSizeMode'
  | 'maxPointSize'
  | 'breakOnGap'
  | 'maxGapSeconds'
>;

/**
 * Viewer에 궤적, 샘플 점, 캡션, 위성/비행기 엔티티를 그린다.
 * 그린 엔티티와 이벤트 리스너를 정리하는 함수를 반환한다.
 */
export const renderFlightScene = (viewer: Viewer, data: SceneData, options: SceneOptions): (() => void) => {
  const { flightPoints, matchedSamples, metricField, format } = data;
  const cleanups: Array<() => void> = [];

  configureClock(viewer, flightPoints);

  const breakOnGap = options.showSatellite === true && options.breakOnGap !== false;

  addTrajectory(viewer, flightPoints, {
    show: options.showTrajectory !== false,
    maxGapMs: breakOnGap ? (options.maxGapSeconds ?? DEFAULTS.maxGapSeconds) * 1000 : Infinity,
  });

  const position = createSampledPosition(flightPoints);

  if (options.showSatellite) {
    if (options.showSamples !== false) {
      addSamplePoints(viewer, matchedSamples, {
        colorField: metricField,
        format,
        getSize: createPointSizer(matchedSamples, {
          mode: options.pointSizeMode ?? 'fixed',
          baseSize: options.pointSize ?? DEFAULTS.pointSize,
          maxSize: options.maxPointSize ?? DEFAULTS.maxPointSize,
        }),
      });
    }

    cleanups.push(
      addCaption(viewer, matchedSamples, {
        show: options.showCaption !== false,
        target: options.captionTarget ?? DEFAULTS.captionTarget,
        format,
      })
    );

    addSatellite(viewer, position);
  } else {
    addAircraft(viewer, position);
  }

  return () => {
    cleanups.forEach((cleanup) => cleanup());

    if (!viewer.isDestroyed()) {
      viewer.entities.removeAll();
    }
  };
};
