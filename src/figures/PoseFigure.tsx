import { memo, useMemo } from 'react';
import { View } from 'react-native';

import { moveByKey } from '@/data/design';
import { color, type ColorName } from '@/theme/tokens';

import { IDLE, mix, poseOf, SPECIAL_POSES, tree, type Figure, type Pose } from './pose';

type Props = {
  /** 무브 키 (moves.json) 또는 자세 배열 */
  move?: string;
  pose?: Pose;
  /** 기본 자세에서 무브 끝 자세까지 섞는 정도 (0~1). 플레이 판정에 따라 덜 된 자세를 보여 줄 때 */
  amount?: number;
  /** 그림 높이(px) */
  height: number;
  tone?: ColorName;
  /** 손목 표시 색 (내 아바타) */
  mark?: ColorName;
};

const LIGHT_BODIES: ColorName[] = ['WHITE', 'CARD', 'BG', 'GRY', 'DMU'];

/** 그림 조각을 그린다 (멈춘 그림과 움직이는 아바타가 함께 쓴다) */
export function FigureView({ fig, tone = 'INK', mark }: { fig: Figure; tone?: ColorName; mark?: ColorName }) {
  const body = color[tone];
  const face = color[LIGHT_BODIES.includes(tone) ? 'DK' : 'WHITE'];
  const fills = { body, face, mark: mark ? color[mark] : body };
  return (
    <View pointerEvents="none" style={{ width: fig.w, height: fig.h, isolation: 'isolate' }}>
      {[...fig.groups]
        .map((g, i) => ({ g, i }))
        .sort((a, b) => a.g.z - b.g.z || a.i - b.i)
        .map(({ g, i }) => (
          <View key={i} style={{ position: 'absolute', left: 0, top: 0, right: 0, bottom: 0, opacity: g.op }}>
            {g.els.map((s, j) => (
              <View
                key={j}
                style={{
                  position: 'absolute',
                  left: s.l,
                  top: s.t,
                  width: s.w,
                  height: s.h,
                  borderRadius: s.r,
                  backgroundColor: s.ring ? 'transparent' : fills[s.fill],
                  borderWidth: s.ring ?? 0,
                  borderStyle: s.ring ? 'dashed' : 'solid',
                  borderColor: fills[s.fill],
                  transformOrigin: s.to != null ? `${s.to}px 50%` : '50% 50%',
                  // 늘 배열로 둔다: 회전이 있다가 없어지면 네이티브는 transform을 null로 받아 멈춘다 (웹은 괜찮아서 iOS에서만 보였다)
                  transform: [{ rotate: `${s.rot ?? 0}deg` }],
                }}
              />
            ))}
          </View>
        ))}
    </View>
  );
}

/** 무브 끝 자세 그림 (막대와 원). 멈춘 그림이고, 움직이는 아바타는 Dancer */
export const PoseFigure = memo(function PoseFigure({ move, pose, amount, height, tone = 'INK', mark }: Props) {
  const fig = useMemo(() => {
    const m = move ? moveByKey[move] : undefined;
    let p = pose ?? (m ? poseOf(m) : (move && SPECIAL_POSES[move]) || IDLE);
    if (amount != null) p = mix(IDLE, p, amount);
    return tree(p, height, { mark: !!mark });
  }, [move, pose, amount, height, mark]);
  return <FigureView fig={fig} tone={tone} mark={mark} />;
});
