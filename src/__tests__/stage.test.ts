/**
 * 화면 비율 조정: 모든 화면을 폭 402로 그려 실제 폭에 맞춘다 (README "화면 크기")
 */
import { stageFor } from '@/theme/stage';

describe('화면 비율', () => {
  it('앱은 폭에 맞춰 줄이거나 키우고, 그리는 폭은 늘 402', () => {
    for (const [w, h] of [
      [320, 568],
      [360, 800],
      [375, 667],
      [402, 874],
      [440, 956],
    ] as const) {
      const s = stageFor(w, h, false);
      expect(s.width).toBe(402);
      expect(s.scale).toBeCloseTo(w / 402);
      // 그린 크기 x 비율 = 실제 화면
      expect(s.width * s.scale).toBeCloseTo(w);
      expect(s.height * s.scale).toBeCloseTo(h);
    }
  });

  it('웹은 폭 500까지 폰으로 보고 채우고, 더 넓으면(PC) 비율 1', () => {
    expect(stageFor(360, 640, true).scale).toBeCloseTo(360 / 402);
    expect(stageFor(500, 900, true).scale).toBeCloseTo(500 / 402);
    expect(stageFor(1280, 800, true)).toEqual({ scale: 1, width: 402, height: 800 });
  });

  it('크기를 아직 모르면(폭 0) 비율 1', () => {
    expect(stageFor(0, 0, false).scale).toBe(1);
  });
});
