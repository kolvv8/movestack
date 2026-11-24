import { useRef, useState, type ComponentRef } from 'react';
import { View, type GestureResponderEvent, type LayoutChangeEvent } from 'react-native';

import { Txt } from '@/components/Txt';
import { tr } from '@/i18n';
import { color } from '@/theme/tokens';

const HANDLE = 28;

type Props = {
  value: readonly [number, number];
  onChange: (value: [number, number]) => void;
  min?: number;
  max?: number;
  /** 눈금 글자 간격 */
  tick?: number;
  step?: number;
};

/**
 * BPM 범위 슬라이더: 6px 트랙, 선택 구간 ACC, 손잡이 28px 원(3px ACC 테두리).
 * 트랙 어디든 누르면 가까운 손잡이가 오고, 그대로 끌어 옮긴다.
 */
export function BpmRangeSlider({ value, onChange, min = 80, max = 160, tick = 20, step = 1 }: Props) {
  const [w, setW] = useState(0);
  const track = useRef<ComponentRef<typeof View>>(null);
  const drag = useRef<{ which: 0 | 1; left: number } | null>(null);

  const toX = (bpm: number) => ((bpm - min) / (max - min)) * w;

  const update = (which: 0 | 1, x: number) => {
    if (!w) return;
    const clamped = Math.max(0, Math.min(w, x));
    const bpm = Math.round((min + (clamped / w) * (max - min)) / step) * step;
    const next: [number, number] = which === 0 ? [Math.min(bpm, value[1] - step), value[1]] : [value[0], Math.max(bpm, value[0] + step)];
    if (next[0] !== value[0] || next[1] !== value[1]) onChange(next);
  };

  const onGrant = (e: GestureResponderEvent) => {
    const pageX = e.nativeEvent.pageX;
    track.current?.measure((_x, _y, _w, _h, left) => {
      const x = pageX - left;
      const which = Math.abs(x - toX(value[0])) <= Math.abs(x - toX(value[1])) ? 0 : 1;
      drag.current = { which, left };
      update(which, x);
    });
  };
  const onMove = (e: GestureResponderEvent) => {
    const d = drag.current;
    if (d) update(d.which, e.nativeEvent.pageX - d.left);
  };
  const onEnd = () => {
    drag.current = null;
  };

  const onLayout = (e: LayoutChangeEvent) => setW(e.nativeEvent.layout.width);
  const ticks = Array.from({ length: Math.floor((max - min) / tick) + 1 }, (_, i) => min + i * tick);

  return (
    <View style={{ gap: 10 }}>
      <View
        ref={track}
        onLayout={onLayout}
        accessibilityRole="adjustable"
        accessibilityLabel={tr(`빠르기 ${value[0]} ~ ${value[1]} BPM`)}
        onStartShouldSetResponder={() => true}
        onMoveShouldSetResponder={() => true}
        onResponderTerminationRequest={() => false}
        onResponderGrant={onGrant}
        onResponderMove={onMove}
        onResponderRelease={onEnd}
        onResponderTerminate={onEnd}
        hitSlop={8}
        style={{ height: HANDLE, justifyContent: 'center' }}
      >
        <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: 11, height: 6, borderRadius: 3, backgroundColor: color.GRY }} />
        {w > 0 && (
          <>
            <View pointerEvents="none" style={{ position: 'absolute', left: toX(value[0]), width: toX(value[1]) - toX(value[0]), top: 11, height: 6, borderRadius: 3, backgroundColor: color.ACC }} />
            {value.map((v, i) => (
              <View
                key={i}
                pointerEvents="none"
                style={{
                  position: 'absolute',
                  left: toX(v) - HANDLE / 2,
                  top: 0,
                  width: HANDLE,
                  height: HANDLE,
                  borderRadius: HANDLE / 2,
                  backgroundColor: color.CARD,
                  borderWidth: 3,
                  borderColor: color.ACC,
                }}
              />
            ))}
          </>
        )}
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        {ticks.map((t) => (
          <Txt key={t} size={13} color="MUT">
            {t}
          </Txt>
        ))}
      </View>
    </View>
  );
}
