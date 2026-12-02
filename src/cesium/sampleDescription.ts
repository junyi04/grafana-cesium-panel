import { AttitudeFormatter, MatchedSample } from '../types';

/** 샘플 클릭 시 InfoBox에 표시할 HTML을 만든다. */
export const buildSampleDescription = ({ sample, attitude }: MatchedSample, format: AttitudeFormatter): string => `
  <div style="
    padding: 12px;
    line-height: 1.8;
    color: #222222;
    background-color: #ffffff;
    font-family: Arial, sans-serif;
    font-size: 14px;
  ">
    <strong>Timestamp</strong>:
    ${new Date(sample.time).toISOString()}<hr/>

    <strong>Latitude</strong>:
    ${sample.latitude.toFixed(6)}°<br/>

    <strong>Longitude</strong>:
    ${sample.longitude.toFixed(6)}°<br/>

    <strong>Altitude</strong>:
    ${(sample.height / 1000).toFixed(2)} km<hr/>

    <strong>Roll</strong>:
    ${format('roll', attitude?.roll)}<br/>

    <strong>Pitch</strong>:
    ${format('pitch', attitude?.pitch)}<br/>

    <strong>Yaw</strong>:
    ${format('yaw', attitude?.yaw)}
  </div>
`;

/** 캡션 라벨에 표시할 여러 줄 텍스트를 만든다. */
export const buildCaptionText = (index: number, { sample, attitude }: MatchedSample, format: AttitudeFormatter) => {
  const timestamp = new Date(sample.time).toISOString().replace('T', ' ').slice(0, 19);

  return (
    `Sample ${index + 1}\n` +
    `${timestamp} UTC\n` +
    `Roll: ${format('roll', attitude?.roll)}\n` +
    `Pitch: ${format('pitch', attitude?.pitch)}\n` +
    `Yaw: ${format('yaw', attitude?.yaw)}`
  );
};
