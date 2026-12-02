import { renderHook } from '@testing-library/react';
import { Viewer } from 'cesium';
import { LoadingState, PanelData } from '@grafana/data';
import { setInitialCamera } from '../cesium/camera';
import { useInitialCamera } from './useInitialCamera';

jest.mock('cesium', () => ({}));
jest.mock('../cesium/camera', () => ({ setInitialCamera: jest.fn() }));

const viewer = {} as Viewer;

const props = (overrides: object = {}, from = 'now-6h', state = LoadingState.Done) => ({
  viewer,
  enabled: true,
  data: { state, timeRange: { raw: { from, to: 'now' } } } as unknown as PanelData,
  flightPoints: [{ time: 0, longitude: 0, latitude: 0, height: 0 }],
  initialFocus: 'all' as const,
  initialZoomKm: 1800,
  ...overrides,
});

const setup = () => renderHook(useInitialCamera, { initialProps: props() });

beforeEach(() => jest.clearAllMocks());

describe('useInitialCamera', () => {
  it('keeps the camera when only the data is refreshed', () => {
    const { rerender } = setup();

    rerender(props({}, 'now-6h', LoadingState.Loading));
    rerender(props());

    expect(setInitialCamera).toHaveBeenCalledTimes(1);
  });

  it('waits for new data before applying a new time range', () => {
    const { rerender } = setup();

    rerender(props({}, 'now-1h', LoadingState.Loading));
    expect(setInitialCamera).toHaveBeenCalledTimes(1);

    rerender(props({}, 'now-1h'));
    expect(setInitialCamera).toHaveBeenCalledTimes(2);
  });

  it.each([
    ['viewer', { viewer: {} as Viewer }],
    ['focus', { initialFocus: 'last' as const }],
    ['zoom', { initialZoomKm: 500 }],
  ])('reapplies when the %s changes', (_, change) => {
    const { rerender } = setup();

    rerender(props(change));

    expect(setInitialCamera).toHaveBeenCalledTimes(2);
  });

  it('reapplies after satellite mode is turned off and on', () => {
    const { rerender } = setup();

    rerender(props({ enabled: false }));
    rerender(props());

    expect(setInitialCamera).toHaveBeenCalledTimes(2);
  });
});
