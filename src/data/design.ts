/**
 * design/data의 JSON을 앱 타입으로 읽는다. 원본은 design/README.md "데이터 파일".
 * 무브와 차트는 서버와 함께 쓰므로 shared/data.ts에 있고, 화면 70장(screens.json)은 앱만 쓴다.
 */
import screensJson from '../../design/data/screens.json';

export * from '@shared/data';

export type ScreenButton = { label: string; to: string; toName: string };
export type ScreenDef = {
  key: string;
  name: string;
  dark: boolean;
  tabBar: boolean;
  flowId: string;
  group: string;
  groupN: number;
  note: string;
  buttons: ScreenButton[];
  copy: string[];
};

export const screens = screensJson as ScreenDef[];
export const screenByKey: Record<string, ScreenDef> = Object.fromEntries(screens.map((s) => [s.key, s]));
