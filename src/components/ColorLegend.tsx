import React from 'react';
import { css } from '@emotion/css';
import { useStyles2 } from '@grafana/ui';
import { testIds } from '../testIds';
import { ColorRange } from '../types';

interface Props {
  title: string;
  range: ColorRange;
  gradient: string | null;
}

/** 측정값 색상 범례 (패널 우측 하단) */
export const ColorLegend: React.FC<Props> = ({ title, range, gradient }) => {
  const styles = useStyles2(getStyles);

  return (
    <div className={styles.container} data-testid={testIds.legend}>
      <div className={styles.title}>{title}</div>
      <div className={styles.bar} style={{ background: gradient ?? '#808080' }} />
      <div className={styles.labels}>
        <span>{range.min.toFixed(2)}°</span>
        <span>{range.max.toFixed(2)}°</span>
      </div>
    </div>
  );
};

// 지도 위에 겹쳐 표시되므로 Grafana 테마와 무관하게 어두운 배경을 유지한다.
const getStyles = () => ({
  container: css({
    position: 'absolute',
    right: 16,
    bottom: 55,
    zIndex: 10,
    width: 220,
    padding: 12,
    borderRadius: 6,
    background: 'rgba(20, 24, 32, 0.85)',
    color: 'white',
    pointerEvents: 'none',
    fontSize: 12,
  }),
  title: css({
    marginBottom: 8,
    fontWeight: 600,
  }),
  bar: css({
    height: 12,
    borderRadius: 3,
  }),
  labels: css({
    display: 'flex',
    justifyContent: 'space-between',
    marginTop: 6,
  }),
});
