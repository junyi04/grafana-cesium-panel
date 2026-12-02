import { createDataFrame, Field, FieldType } from '@grafana/data';
import { buildLegendGradient, computeColorRange } from './colorRange';
import { createAttitudeFormatter, findField, formatFieldValue } from './fields';
import { findNearestAttitude } from './findNearestAttitude';
import { getExtent, matchSamples } from './matchSamples';
import { parseAttitudePoints } from './parseAttitudePoints';
import { parseFlightPoints } from './parseFlightPoints';
import { createPointSizer } from './pointSize';
import { splitSegments } from './splitSegments';
import { AttitudePoint, MatchedSample } from '../types';

const flightFrame = (rows: Array<[number, number, number, number]>) =>
  createDataFrame({
    fields: [
      { name: 'time', type: FieldType.time, values: rows.map((r) => r[0]) },
      { name: 'Longitude', type: FieldType.number, values: rows.map((r) => r[1]) },
      { name: 'Latitude', type: FieldType.number, values: rows.map((r) => r[2]) },
      { name: 'Height', type: FieldType.number, values: rows.map((r) => r[3]) },
    ],
  });

const attitude = (time: number, roll = 0): AttitudePoint => ({ time, roll, pitch: 0, yaw: 0 });

const matched = (values: Array<number | null>): MatchedSample[] =>
  values.map((value, i) => ({
    sample: { time: i, longitude: 0, latitude: 0, height: 0 },
    attitude: value === null ? null : attitude(i, value),
    value,
  }));

describe('parseFlightPoints', () => {
  it('drops invalid rows, sorts by time and removes duplicate timestamps', () => {
    const frame = flightFrame([
      [3000, 10, 10, 100],
      [1000, 200, 10, 100], // longitude out of range
      [2000, 20, 20, NaN], // invalid height
      [1000, 5, 5, 50],
      [3000, 99, 9, 9], // duplicate time
    ]);

    expect(parseFlightPoints([frame])).toEqual([
      { time: 1000, longitude: 5, latitude: 5, height: 50 },
      { time: 3000, longitude: 10, latitude: 10, height: 100 },
    ]);
  });

  it('ignores frames without position fields', () => {
    const frame = createDataFrame({ fields: [{ name: 'time', type: FieldType.time, values: [1] }] });

    expect(parseFlightPoints([frame])).toEqual([]);
  });
});

describe('parseAttitudePoints', () => {
  it('extracts and sorts attitude rows', () => {
    const frame = createDataFrame({
      fields: [
        { name: 'time', type: FieldType.time, values: [2000, 1000] },
        { name: 'roll', type: FieldType.number, values: [2, 1] },
        { name: 'pitch', type: FieldType.number, values: [20, 10] },
        { name: 'yaw', type: FieldType.number, values: [200, 100] },
      ],
    });

    expect(parseAttitudePoints([frame])).toEqual([
      { time: 1000, roll: 1, pitch: 10, yaw: 100 },
      { time: 2000, roll: 2, pitch: 20, yaw: 200 },
    ]);
  });
});

describe('findNearestAttitude', () => {
  const points = [attitude(1000, 1), attitude(2000, 2), attitude(10000, 3)];

  it('returns the closest sample', () => {
    expect(findNearestAttitude(1400, points)?.roll).toBe(1);
    expect(findNearestAttitude(1600, points)?.roll).toBe(2);
    expect(findNearestAttitude(12000, points)?.roll).toBe(3);
  });

  it('returns null when the gap exceeds the limit or list is empty', () => {
    expect(findNearestAttitude(3500, points, 1000)).toBeNull();
    expect(findNearestAttitude(0, [])).toBeNull();
  });
});

describe('matchSamples / getExtent', () => {
  it('attaches the selected metric value', () => {
    const result = matchSamples(
      [
        { time: 1000, longitude: 0, latitude: 0, height: 0 },
        { time: 99999, longitude: 0, latitude: 0, height: 0 },
      ],
      [attitude(1000, 7)],
      'roll'
    );

    expect(result.map((r) => r.value)).toEqual([7, null]);
  });

  it('computes extent without spreading large arrays', () => {
    const values = Array.from({ length: 300000 }, (_, i) => i);

    expect(getExtent(values)).toEqual({ min: 0, max: 299999 });
    expect(getExtent([])).toBeNull();
  });
});

describe('fields', () => {
  const series = [
    createDataFrame({
      fields: [{ name: 'roll', type: FieldType.number, values: [1] }],
    }),
  ];

  it('finds a field across frames', () => {
    expect(findField(series, 'roll')?.name).toBe('roll');
    expect(findField(series, 'yaw')).toBeUndefined();
  });

  it('formats with field.display when available, otherwise with degrees', () => {
    const field = { display: () => ({ text: '1.5', suffix: ' deg', numeric: 1.5 }) } as unknown as Field;

    expect(formatFieldValue(field, 1.5)).toBe('1.5 deg');
    expect(formatFieldValue(undefined, 1.234)).toBe('1.23°');
    expect(formatFieldValue(undefined, undefined)).toBe('No data');
    expect(createAttitudeFormatter(series)('pitch', NaN)).toBe('No data');
  });
});

describe('computeColorRange', () => {
  it('uses data range when Grafana min/max are not configured', () => {
    expect(computeColorRange(matched([3, null, -1, 5]), undefined)).toEqual({
      min: -1,
      max: 5,
      dataMin: -1,
      dataMax: 5,
    });
  });

  it('prefers configured min/max', () => {
    const field = { config: { min: -10, max: 10 } } as unknown as Field;

    expect(computeColorRange(matched([1, 2]), field)).toMatchObject({ min: -10, max: 10, dataMin: 1, dataMax: 2 });
  });

  it('returns null when there is no usable range', () => {
    expect(computeColorRange(matched([null]), undefined)).toBeNull();
    expect(computeColorRange(matched([4, 4]), undefined)).toBeNull();
  });
});

describe('buildLegendGradient', () => {
  it('builds a CSS gradient from field colors', () => {
    const field = { display: () => ({ text: '', numeric: 0, color: 'red' }) } as unknown as Field;
    const gradient = buildLegendGradient(field, { min: 0, max: 1, dataMin: 0, dataMax: 1 });

    expect(gradient).toMatch(/^linear-gradient\(to right, red 0%, red 1.5625%/);
    expect(buildLegendGradient(undefined, { min: 0, max: 1, dataMin: 0, dataMax: 1 })).toBeNull();
  });
});

describe('createPointSizer', () => {
  it('returns base size in fixed mode', () => {
    const size = createPointSizer(matched([0, 10]), { mode: 'fixed', baseSize: 7, maxSize: 16 });

    expect(size(10)).toBe(7);
  });

  it('maps values linearly in byValue mode', () => {
    const size = createPointSizer(matched([0, 10]), { mode: 'byValue', baseSize: 4, maxSize: 14 });

    expect(size(0)).toBe(4);
    expect(size(5)).toBe(9);
    expect(size(10)).toBe(14);
    expect(size(null)).toBe(4);
  });
});

describe('splitSegments', () => {
  const items = [0, 1000, 2000, 30000, 31000].map((time) => ({ time }));

  it('splits when the gap exceeds the limit', () => {
    expect(splitSegments(items, 15000).map((s) => s.length)).toEqual([3, 2]);
  });

  it('keeps one segment when the limit is Infinity', () => {
    expect(splitSegments(items, Infinity).map((s) => s.length)).toEqual([5]);
  });
});
