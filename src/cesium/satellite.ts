import { Color, PositionProperty, Viewer } from 'cesium';

/** 현재 시각의 위성 위치에 점을 추가한다. */
export const addSatellite = (viewer: Viewer, position: PositionProperty) =>
  viewer.entities.add({
    id: 'satellite',
    name: 'Satellite',
    position,
    point: {
      pixelSize: 14,
      color: Color.CYAN,
      outlineColor: Color.WHITE,
      outlineWidth: 2,
    },
  });
