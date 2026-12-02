import { RefObject, useEffect, useState } from 'react';
import { Viewer } from 'cesium';
import { createViewer, ViewerOptions } from '../cesium/createViewer';

interface UseCesiumViewerParams extends ViewerOptions {
  containerRef: RefObject<HTMLDivElement | null>;
  /** false면 Viewer를 만들지 않는다. (데이터 부족 등) */
  enabled: boolean;
  width: number;
  height: number;
}

/**
 * Cesium Viewer의 생성·파괴·크기 조정을 관리한다.
 * 지도 타일 / 2D·3D 모드가 바뀔 때만 Viewer를 다시 만든다.
 */
export const useCesiumViewer = ({ containerRef, enabled, mapTiles, viewMode, width, height }: UseCesiumViewerParams) => {
  const [viewer, setViewer] = useState<Viewer | null>(null);

  useEffect(() => {
    const container = containerRef.current;

    if (!enabled || !container) {
      return;
    }

    const instance = createViewer(container, { mapTiles, viewMode });
    setViewer(instance);

    return () => {
      setViewer(null);

      if (!instance.isDestroyed()) {
        instance.destroy();
      }
    };
  }, [containerRef, enabled, mapTiles, viewMode]);

  useEffect(() => {
    viewer?.resize();
  }, [viewer, width, height]);

  return viewer;
};
