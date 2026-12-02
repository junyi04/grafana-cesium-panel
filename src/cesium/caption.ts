import { Cartesian2, Color, ConstantProperty, Viewer } from 'cesium';
import { AttitudeFormatter, MatchedSample, SimpleOptions } from '../types';
import { toCartesian } from './position';
import { parseSampleIndex } from './samples';
import { buildCaptionText } from './sampleDescription';

export interface CaptionOptions {
  show: boolean;
  target: NonNullable<SimpleOptions['captionTarget']>;
  format: AttitudeFormatter;
}

/**
 * 선택한 샘플 옆에 표시할 고정 Caption을 추가한다.
 * - first / last: 해당 샘플에 고정
 * - selected: 사용자가 점을 클릭하면 Caption 이동
 *
 * 등록한 이벤트 리스너를 해제하는 함수를 반환한다.
 */
export const addCaption = (viewer: Viewer, matched: MatchedSample[], options: CaptionOptions): (() => void) => {
  if (matched.length === 0) {
    return () => {};
  }

  const caption = viewer.entities.add({
    id: 'sample-caption',
    name: 'Sample Caption',
    show: false,
    position: toCartesian(matched[0].sample),
    label: {
      text: '',
      font: '14px sans-serif',
      fillColor: Color.WHITE,
      showBackground: true,
      backgroundColor: Color.BLACK.withAlpha(0.8),
      pixelOffset: new Cartesian2(20, -35),
      disableDepthTestDistance: Number.POSITIVE_INFINITY,
    },
  });

  const displayCaption = (index: number | null) => {
    if (index === null || !options.show || !matched[index]) {
      caption.show = false;
      return;
    }

    caption.label!.text = new ConstantProperty(buildCaptionText(index, matched[index], options.format));
    caption.show = true;
  };

  if (options.target === 'first') {
    displayCaption(0);
  } else if (options.target === 'last') {
    displayCaption(matched.length - 1);
  } else {
    return viewer.selectedEntityChanged.addEventListener((entity) => {
      displayCaption(parseSampleIndex(entity?.id));
    });
  }

  return () => {};
};
