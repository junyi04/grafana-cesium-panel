import { Viewer } from 'cesium';
import { SimpleOptions } from '../types';
import { addAircraft } from './aircraft';
import { addCaption } from './caption';
import { addSamplePoints } from './samples';
import { addSatellite } from './satellite';
import { renderFlightScene } from './scene';

jest.mock('cesium', () => ({}));
jest.mock('./aircraft', () => ({ addAircraft: jest.fn() }));
jest.mock('./caption', () => ({ addCaption: jest.fn() }));
jest.mock('./clock', () => ({ configureClock: jest.fn() }));
jest.mock('./samples', () => ({ addSamplePoints: jest.fn() }));
jest.mock('./satellite', () => ({ addSatellite: jest.fn() }));
jest.mock('./trajectory', () => ({ addTrajectory: jest.fn(), createSampledPosition: jest.fn() }));

const removeListener = jest.fn();

const render = (options: SimpleOptions) => {
  const removeAll = jest.fn();
  const viewer = { entities: { removeAll }, isDestroyed: () => false } as unknown as Viewer;
  const data = { flightPoints: [], matchedSamples: [], metricField: undefined, format: () => '' };

  return { removeAll, cleanup: renderFlightScene(viewer, data, options) };
};

beforeEach(() => {
  jest.clearAllMocks();
  jest.mocked(addCaption).mockReturnValue(removeListener);
});

describe('renderFlightScene', () => {
  it('keeps the caption when sample points are hidden', () => {
    render({ showSatellite: true, showSamples: false });

    expect(addSamplePoints).not.toHaveBeenCalled();
    expect(addCaption).toHaveBeenCalledTimes(1);
    expect(addSatellite).toHaveBeenCalledTimes(1);
  });

  it('draws only the aircraft in aircraft mode', () => {
    render({ showSatellite: false });

    expect(addAircraft).toHaveBeenCalledTimes(1);
    expect(addSamplePoints).not.toHaveBeenCalled();
    expect(addCaption).not.toHaveBeenCalled();
  });

  it('removes listeners and entities on cleanup', () => {
    const { cleanup, removeAll } = render({ showSatellite: true });

    cleanup();

    expect(removeListener).toHaveBeenCalledTimes(1);
    expect(removeAll).toHaveBeenCalledTimes(1);
  });
});
