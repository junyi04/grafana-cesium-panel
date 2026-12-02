import { SampledPositionProperty, VelocityOrientationProperty, Viewer } from 'cesium';
import { PLUGIN_BASE } from '../constants';

/** 비행기 3D 모델을 추가하고 카메라가 따라가도록 설정한다. */
export const addAircraft = (viewer: Viewer, position: SampledPositionProperty) => {
  const aircraft = viewer.entities.add({
    id: 'aircraft',
    name: 'Aircraft',
    position,
    orientation: new VelocityOrientationProperty(position),
    model: {
      uri: `${PLUGIN_BASE}data/plane.glb`,
      scale: 1,
      minimumPixelSize: 128,
      maximumScale: 200,
    },
  });

  viewer.trackedEntity = aircraft;

  return aircraft;
};
