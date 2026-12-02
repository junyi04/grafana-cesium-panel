import {
  ArcGisMapServerImageryProvider,
  EllipsoidTerrainProvider,
  ImageryLayer,
  OpenStreetMapImageryProvider,
  SceneMode,
  Viewer,
} from 'cesium';
import { PLUGIN_BASE } from '../constants';
import { SimpleOptions } from '../types';

const ARCGIS_WORLD_IMAGERY_URL = 'https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer';
const OSM_TILE_URL = 'https://tile.openstreetmap.org/';

export type ViewerOptions = Pick<SimpleOptions, 'mapTiles' | 'viewMode'>;

/** Cesium 위젯 CSS를 한 번만 로드한다. */
const ensureCesiumCss = () => {
  if (document.querySelector('link[data-cesium-css]')) {
    return;
  }

  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = `${PLUGIN_BASE}cesium/Widgets/widgets.css`;
  link.setAttribute('data-cesium-css', 'true');
  document.head.appendChild(link);
};

const createBaseLayer = (mapTiles: ViewerOptions['mapTiles']): ImageryLayer =>
  mapTiles === 'satellite'
    ? ImageryLayer.fromProviderAsync(ArcGisMapServerImageryProvider.fromUrl(ARCGIS_WORLD_IMAGERY_URL))
    : new ImageryLayer(new OpenStreetMapImageryProvider({ url: OSM_TILE_URL }));

/** 지도 타일과 2D/3D 모드를 적용한 Cesium Viewer를 생성한다. */
export const createViewer = (container: HTMLElement, options: ViewerOptions): Viewer => {
  ensureCesiumCss();

  return new Viewer(container, {
    animation: false,
    timeline: false,
    shouldAnimate: false,
    baseLayerPicker: false,
    baseLayer: createBaseLayer(options.mapTiles),
    sceneMode: options.viewMode === '2d' ? SceneMode.SCENE2D : SceneMode.SCENE3D,
    terrainProvider: new EllipsoidTerrainProvider(),
    geocoder: false,
    homeButton: false,
    sceneModePicker: false,
    navigationHelpButton: false,
    fullscreenButton: false,
    infoBox: true,
    selectionIndicator: true,
  });
};
