import { PanelPlugin } from '@grafana/data';
import { SimplePanel } from './components/SimplePanel';
import { SimpleOptions } from './types';

export const plugin = new PanelPlugin<SimpleOptions>(
  SimplePanel
)
  .useFieldConfig()
  .setPanelOptions((builder) => {
  return builder
    .addBooleanSwitch({
      path: 'showSatellite',
      name: 'Satellite mode',
      defaultValue: false,
    })
    .addSelect({
      path: 'colorMetric',
      name: 'Sample color by',
      defaultValue: 'roll',
      settings: {
        options: [
          { label: 'Roll', value: 'roll' },
          { label: 'Pitch', value: 'pitch' },
          { label: 'Yaw', value: 'yaw' },
        ],
      },
      showIf: (config) => config.showSatellite === true,
    })
    .addSliderInput({
      path: 'pointSize',
      name: 'Sample point size',
      defaultValue: 7,
      settings: {
        min: 2,
        max: 16,
        step: 1,
      },
      showIf: (config) => config.showSatellite === true,
    })
    .addBooleanSwitch({
      path: 'showTrajectory',
      name: 'Show trajectory',
      defaultValue: true,
      showIf: (config) => config.showSatellite === true,
    })
    .addBooleanSwitch({
      path: 'showSamples',
      name: 'Show sample points',
      defaultValue: true,
      showIf: (config) => config.showSatellite === true,
    })
    .addBooleanSwitch({
      path: 'showCaption',
      name: 'Show caption',
      defaultValue: true,
      showIf: (config) => config.showSatellite === true,
    })
    .addSelect({
      path: 'captionTarget',
      name: 'Caption target',
      description: 'Choose which sample displays the caption',
      defaultValue: 'last',
      settings: {
        options: [
          { label: 'First sample', value: 'first' },
          { label: 'Last sample', value: 'last' },
          { label: 'Selected sample', value: 'selected' },
        ],
      },
      showIf: (config) =>
        config.showSatellite === true &&
        config.showCaption !== false,
  })
    .addSelect({
      path: 'mapTiles',
      name: 'Map tiles',
      defaultValue: 'osm',
      settings: {
        options: [
          { label: 'OpenStreetMap', value: 'osm' },
          { label: 'Satellite imagery', value: 'satellite' },
        ],
      },
      showIf: (config) => config.showSatellite === true,
    })
    .addSelect({
      path: 'viewMode',
      name: 'View mode',
      defaultValue: '3d',
      settings: {
        options: [
          { label: '3D Globe', value: '3d' },
          { label: '2D Map', value: '2d' },
        ],
      },
      showIf: (config) => config.showSatellite === true,
    })
    .addSelect({
      path: 'initialFocus',
      name: 'Initial focus',
      defaultValue: 'all',
      settings: {
        options: [
          { label: 'All samples', value: 'all' },
          { label: 'Last sample', value: 'last' },
        ],
      },
      showIf: (config) => config.showSatellite === true,
    })
    .addSliderInput({
      path: 'initialZoomKm',
      name: 'Initial zoom distance (km)',
      defaultValue: 1800,
      settings: {
        min: 200,
        max: 10000,
        step: 100,
      },
      showIf: (config) =>
        config.showSatellite === true &&
        config.initialFocus === 'last',
    })
    .addSelect({
      path: 'pointSizeMode',
      name: 'Point size mode',
      defaultValue: 'fixed',
      settings: {
        options: [
          { label: 'Fixed size', value: 'fixed' },
          { label: 'By measurement value', value: 'byValue' },
        ],
      },
      showIf: (config) => config.showSatellite === true,
    })
    .addSliderInput({
      path: 'maxPointSize',
      name: 'Maximum point size',
      defaultValue: 16,
      settings: {
        min: 2,
        max: 32,
        step: 1,
      },
      showIf: (config) =>
        config.showSatellite === true &&
        config.pointSizeMode === 'byValue',
    })
    .addBooleanSwitch({
      path: 'breakOnGap',
      name: 'Disconnect large gaps',
      defaultValue: true,
      showIf: (config) => config.showSatellite === true,
    })
    .addSliderInput({
      path: 'maxGapSeconds',
      name: 'Maximum gap (seconds)',
      defaultValue: 15,
      settings: {
        min: 1,
        max: 300,
        step: 1,
      },
      showIf: (config) =>
        config.showSatellite === true &&
        config.breakOnGap !== false,
    })
});
