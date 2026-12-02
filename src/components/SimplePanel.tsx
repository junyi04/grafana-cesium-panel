import React, { useEffect, useRef } from 'react';
import { css } from '@emotion/css';
import { PanelProps } from '@grafana/data';
import { PanelDataErrorView } from '@grafana/runtime';
import { useStyles2 } from '@grafana/ui';
import { renderFlightScene } from '../cesium/scene';
import { DEFAULTS } from '../constants';
import { useCesiumViewer } from '../hooks/useCesiumViewer';
import { useFlightData } from '../hooks/useFlightData';
import { useInitialCamera } from '../hooks/useInitialCamera';
import { testIds } from '../testIds';
import { SimpleOptions } from '../types';
import { ColorLegend } from './ColorLegend';

interface Props extends PanelProps<SimpleOptions> {}

export const SimplePanel: React.FC<Props> = ({ id, width, height, data, options, fieldConfig }) => {
  const styles = useStyles2(getStyles);
  const containerRef = useRef<HTMLDivElement>(null);
  const metric = options.colorMetric ?? DEFAULTS.colorMetric;

  // 1. 데이터 파싱 및 파생 값 계산
  const { flightPoints, matchedSamples, metricField, format, colorRange, legendGradient } = useFlightData(
    data.series,
    metric
  );

  const hasTrack = flightPoints.length >= 2;
  const hasRows = data.series.some((frame) => frame.length > 0);

  // 2. Viewer 생성 (지도 타일 / 2D·3D 변경 시에만 재생성)
  const viewer = useCesiumViewer({
    containerRef,
    enabled: hasTrack,
    mapTiles: options.mapTiles,
    viewMode: options.viewMode,
    width,
    height,
  });

  // 3. 엔티티 그리기 (데이터 / 표시 옵션 변경 시 다시 그림)
  useEffect(() => {
    if (!viewer || !hasTrack) {
      return;
    }

    return renderFlightScene(
      viewer,
      { flightPoints, matchedSamples, metricField, format },
      {
        showSatellite: options.showSatellite,
        showTrajectory: options.showTrajectory,
        showSamples: options.showSamples,
        showCaption: options.showCaption,
        captionTarget: options.captionTarget,
        pointSize: options.pointSize,
        pointSizeMode: options.pointSizeMode,
        maxPointSize: options.maxPointSize,
        breakOnGap: options.breakOnGap,
        maxGapSeconds: options.maxGapSeconds,
      }
    );
  }, [
    viewer,
    hasTrack,
    flightPoints,
    matchedSamples,
    metricField,
    format,
    options.showSatellite,
    options.showTrajectory,
    options.showSamples,
    options.showCaption,
    options.captionTarget,
    options.pointSize,
    options.pointSizeMode,
    options.maxPointSize,
    options.breakOnGap,
    options.maxGapSeconds,
  ]);

  // 4. 초기 카메라 위치 (위성 모드만, 비행기 모드는 trackedEntity가 따라감)
  useInitialCamera({
    viewer,
    enabled: options.showSatellite === true,
    data,
    flightPoints,
    initialFocus: options.initialFocus,
    initialZoomKm: options.initialZoomKm ?? DEFAULTS.initialZoomKm,
  });

  return (
    <div className={styles.wrapper} style={{ width, height }}>
      <div ref={containerRef} className={styles.viewer} data-testid={testIds.viewer} />

      {!hasTrack && (
        <PanelDataErrorView
          panelId={id}
          data={data}
          fieldConfig={fieldConfig}
          // 조회 결과가 아예 없으면 Grafana 기본 문구(No data)를 사용한다.
          message={
            hasRows ? 'At least two valid positions are required (time, latitude, longitude, height).' : undefined
          }
        />
      )}

      {options.showSatellite && colorRange && (
        <ColorLegend title={`${metric.toUpperCase()} (°)`} range={colorRange} gradient={legendGradient} />
      )}
    </div>
  );
};

const getStyles = () => ({
  wrapper: css({
    position: 'relative',
    overflow: 'hidden',
  }),
  viewer: css({
    position: 'absolute',
    inset: 0,
    width: '100%',
    height: '100%',
  }),
});
