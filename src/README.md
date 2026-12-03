# Cesium Satellite Viewer

Show satellite and aircraft positions from your time series data on a [CesiumJS](https://cesium.com/platform/cesiumjs/) 3D globe. The panel draws the trajectory for the selected time range and colors each sample by a telemetry value such as roll, pitch, or yaw.

![Satellite orbit colored by roll](https://raw.githubusercontent.com/junyi04/grafana-cesium-panel/main/src/img/screenshot-satellite.png)

## Features

- Satellite mode: trajectory, sample points, current position, and attitude (roll, pitch, yaw) for each sample
- Aircraft mode: 3D aircraft model that follows the flight path
- Colors from the standard Grafana color scheme and thresholds, with a color legend
- Point size can follow the selected value
- Caption and info box with the time and attitude of a sample
- OpenStreetMap or satellite imagery (Esri World Imagery), in 3D globe or 2D map view
- Trajectory breaks where the data has large time gaps

## Requirements

- Grafana 13.2.0 or later
- A browser with WebGL support
- Access from the browser to `tile.openstreetmap.org` and `services.arcgisonline.com` for map tiles
- A data source that returns the fields below. The examples use InfluxDB 2 with Flux.

## Data format

The panel finds data by field name, not by query or measurement name.

**Positions (required).** One frame with a time field and these number fields. At least two valid positions are required.

| Field       | Unit                  |
| ----------- | --------------------- |
| `latitude`  | degrees (-90 to 90)   |
| `longitude` | degrees (-180 to 180) |
| `height`    | meters                |

**Attitude (optional, satellite mode).** One frame with a time field and `roll`, `pitch`, and `yaw` in degrees. Each position is matched with the nearest attitude sample within 5 seconds. Positions without a match are drawn in gray.

Example Flux query for positions:

```flux
from(bucket: "satellite")
  |> range(start: v.timeRangeStart, stop: v.timeRangeStop)
  |> filter(fn: (r) => r._measurement == "satellite_position")
  |> filter(fn: (r) => r._field == "latitude" or r._field == "longitude" or r._field == "height")
  |> pivot(rowKey: ["_time"], columnKey: ["_field"], valueColumn: "_value")
  |> keep(columns: ["_time", "latitude", "longitude", "height"])
  |> sort(columns: ["_time"])
```

The attitude query is the same with `roll`, `pitch`, and `yaw`. `pivot` is required so that all values of a sample are in one row.

## Getting started

1. Add a panel and select the **Cesium Satellite Viewer** visualization.
2. Add a position query (Query A). For satellite data, also add an attitude query (Query B).
3. Turn on **Satellite mode** to show the attitude options and legend. Leave it off for aircraft mode.
4. Choose the value to color by in **Sample color by**, and set the colors in **Standard options → Color scheme** and **Thresholds**.
5. Set the dashboard time range to a period that has data.

| Option                                                   | Description                                    |
| -------------------------------------------------------- | ---------------------------------------------- |
| Satellite mode                                           | Satellite or aircraft display                  |
| Sample color by                                          | Roll, pitch, or yaw                            |
| Show sample points / Sample point size / Point size mode | Sample points and their size                   |
| Show trajectory / Disconnect large gaps / Maximum gap    | Trajectory line and where it breaks            |
| Show caption / Caption target                            | Caption on the first, last, or selected sample |
| Map tiles / View mode                                    | OpenStreetMap or satellite imagery, 3D or 2D   |
| Initial focus / Initial zoom distance                    | Initial camera position                        |

## Limitations

- Attitude values are shown as colors and numbers. The 3D model is not rotated by attitude.
- Large numbers of points slow down rendering. Limit or aggregate long time ranges in the query.

## Documentation

- [Panel options](https://github.com/junyi04/grafana-cesium-panel/blob/main/docs/CONFIGURATION.md) (Korean)
- [Data format and queries](https://github.com/junyi04/grafana-cesium-panel/blob/main/docs/DATA.md) (Korean)
- [Source code](https://github.com/junyi04/grafana-cesium-panel)

## Feedback

Report bugs and suggestions in [GitHub Issues](https://github.com/junyi04/grafana-cesium-panel/issues).

## Acknowledgements

- [CesiumJS](https://github.com/CesiumGS/cesium) (Apache License 2.0), including the `Cesium_Air.glb` aircraft model
- Map data © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors; satellite imagery from Esri World Imagery
