import { Matrix4, Viewer } from 'cesium';
import { setInitialCamera } from './camera';

jest.mock('cesium', () => ({
  BoundingSphere: { fromPoints: jest.fn(() => 'bounds') },
  Cartesian3: { fromDegrees: jest.fn((...args: number[]) => args) },
  HeadingPitchRange: jest.fn(),
  Matrix4: { IDENTITY: 'identity' },
}));

const points = [
  { time: 0, longitude: 1, latitude: 2, height: 1000 },
  { time: 1, longitude: 3, latitude: 4, height: 2000 },
];

const createViewerMock = () => {
  const camera = { lookAtTransform: jest.fn(), setView: jest.fn(), viewBoundingSphere: jest.fn() };

  return { camera, viewer: { camera } as unknown as Viewer };
};

describe('setInitialCamera', () => {
  it('releases the rotation center before moving to the last sample', () => {
    const { camera, viewer } = createViewerMock();

    setInitialCamera(viewer, points, { initialFocus: 'last', initialZoomKm: 10 });

    expect(camera.lookAtTransform).toHaveBeenCalledWith(Matrix4.IDENTITY);
    expect(camera.setView).toHaveBeenCalledWith({ destination: [3, 4, 12000] });
    expect(camera.lookAtTransform.mock.invocationCallOrder[0]).toBeLessThan(
      camera.setView.mock.invocationCallOrder[0]
    );
  });

  it('fits all samples otherwise', () => {
    const { camera, viewer } = createViewerMock();

    setInitialCamera(viewer, points, { initialFocus: 'all', initialZoomKm: 10 });

    expect(camera.viewBoundingSphere).toHaveBeenCalledTimes(1);
    expect(camera.setView).not.toHaveBeenCalled();
  });
});
