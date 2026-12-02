import { Pressable, View } from 'react-native';

import { Check } from '@/components/Icons';
import { toast } from '@/components/Overlay';
import { touchArea } from '@/components/touch';
import { Txt } from '@/components/Txt';
import { useTr } from '@/i18n';
import { levelNotReady } from '@/nav/system';
import { color, radius, shadow } from '@/theme/tokens';

/** 분할 버튼: 높이 44~48, 안쪽 4, 모서리 14, SEG 바탕. 선택한 칸은 CARD 바탕과 작은 그림자 */
export function Segmented({
  options,
  value,
  onChange,
  height = 48,
  disabled = [],
}: {
  options: readonly string[];
  value: number;
  onChange: (index: number) => void;
  height?: 44 | 48;
  /** 고를 수 없는 칸 (DASH 글자) */
  disabled?: readonly number[];
}) {
  return (
    <View accessibilityRole="tablist" style={{ height, borderRadius: radius.r14, backgroundColor: color.SEG, flexDirection: 'row' }}>
      {options.map((label, i) => {
        const on = i === value;
        const off = disabled.includes(i);
        return (
          <Pressable
            key={label}
            accessibilityRole="tab"
            accessibilityState={{ selected: on, disabled: off }}
            onPress={() => onChange(i)}
            style={{ flex: 1, padding: 4, paddingLeft: i === 0 ? 4 : 2, paddingRight: i === options.length - 1 ? 4 : 2 }}
          >
            <View
              style={{
                flex: 1,
                borderRadius: radius.r10,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: on ? color.CARD : 'transparent',
                boxShadow: on ? shadow.small : undefined,
              }}
            >
              <Txt size={15} lh={1.2} color={on ? 'INK' : off ? 'DASH' : 'MUT'} numberOfLines={1}>
                {label}
              </Txt>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const LEVELS = [1, 2, 3, 4, 5] as const;
export type Level = (typeof LEVELS)[number];

/**
 * 레벨 토글 Lv 1~5. Lv 4와 Lv 5는 준비 중이라 점선 테두리로 비활성이고, 누르면 onLockedPress (Lv 4 준비 중 화면).
 * buttons: 곡 고르기와 무브 차트 (여러 개 고르기 가능), segment: 배틀 만들기 (분할 버튼 모양)
 */
export function LevelToggle({
  value,
  onChange,
  onLockedPress,
  variant = 'buttons',
  locked = [4, 5],
}: {
  value: readonly Level[];
  onChange: (level: Level) => void;
  onLockedPress?: (level: Level) => void;
  variant?: 'buttons' | 'segment';
  locked?: readonly Level[];
}) {
  const tr = useTr();
  // 준비 중인 레벨은 그 화면이 따로 정한 일이 없으면 준비 중이라고 알린다
  const press = (lv: Level) => (locked.includes(lv) ? (onLockedPress ? onLockedPress(lv) : toast(levelNotReady(lv))) : onChange(lv));
  if (variant === 'segment') {
    return <Segmented options={LEVELS.map((l) => `Lv ${l}`)} value={(value[0] ?? 1) - 1} onChange={(i) => press(LEVELS[i] ?? 1)} disabled={locked.map((l) => l - 1)} />;
  }
  return (
    <View style={{ flexDirection: 'row', gap: 6 }}>
      {LEVELS.map((lv) => {
        const on = value.includes(lv);
        const off = locked.includes(lv);
        return (
          <Pressable
            key={lv}
            accessibilityRole="button"
            accessibilityState={{ selected: on, disabled: off }}
            accessibilityLabel={tr(`Lv ${lv}${off ? ', 준비 중' : ''}`)}
            onPress={() => press(lv)}
            style={{
              flex: 1,
              height: 44,
              borderRadius: radius.r12,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: on ? color.INK : 'transparent',
              borderWidth: on ? 0 : 1,
              borderColor: color.DASH,
              borderStyle: off ? 'dashed' : 'solid',
            }}
          >
            <Txt size={15} lh={1.2} color={on ? 'WHITE' : off ? 'DASH' : 'INK'}>{`Lv ${lv}`}</Txt>
          </Pressable>
        );
      })}
    </View>
  );
}

/** 칩: 높이 36, 모서리 999. 선택은 INK 바탕 흰 글, 아니면 1px DASH 테두리. 터치 영역은 44까지 늘린다 */
export function Chip({ label, selected, onPress }: { label: string; selected?: boolean; onPress?: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={touchArea(4)}
    >
      <View
        style={{
          height: 36,
          paddingHorizontal: 14,
          borderRadius: radius.pill,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: selected ? color.INK : 'transparent',
          borderWidth: selected ? 0 : 1,
          borderColor: color.DASH,
        }}
      >
        <Txt size={14} lh={1.2} color={selected ? 'WHITE' : 'INK'}>
          {label}
        </Txt>
      </View>
    </Pressable>
  );
}

/** 켜고 끄기: 50×30, 안쪽 3, 손잡이 24 */
export function Toggle({ value, onChange, label }: { value: boolean; onChange: (v: boolean) => void; label?: string }) {
  const tr = useTr();
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityState={{ checked: value }}
      accessibilityLabel={label && tr(label)}
      onPress={() => onChange(!value)}
      style={touchArea(7)}
    >
      <View
        style={{
          width: 50,
          height: 30,
          padding: 3,
          borderRadius: radius.r15,
          backgroundColor: color[value ? 'ACC' : 'TOGGLE_OFF'],
          flexDirection: 'row',
          justifyContent: value ? 'flex-end' : 'flex-start',
        }}
      >
        <View style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: color.WHITE }} />
      </View>
    </Pressable>
  );
}

/** 고르기 상자. square: 약관 동의 (22px, 모서리 6), round: 공개 동의 (24px 원) */
export function Checkbox({ value, onChange, shape = 'square', label }: { value: boolean; onChange: (v: boolean) => void; shape?: 'square' | 'round'; label?: string }) {
  const tr = useTr();
  const size = shape === 'round' ? 24 : 22;
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked: value }}
      accessibilityLabel={label && tr(label)}
      onPress={() => onChange(!value)}
      style={touchArea(11)}
    >
      <View
        style={{
          width: size,
          height: size,
          borderRadius: shape === 'round' ? size / 2 : radius.r6,
          borderWidth: value ? 0 : 2,
          borderColor: color.DASH,
          backgroundColor: value ? color.ACC : 'transparent',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {value ? <Check size={11} /> : null}
      </View>
    </Pressable>
  );
}

/** 고르기 카드: 라디오, 제목 18, 설명 13. 고른 카드는 2px ACC 테두리 (배틀 방식, 올릴 곳) */
export function OptionCard({ title, desc, selected, onPress }: { title: string; desc: string; selected: boolean; onPress: () => void }) {
  const tr = useTr();
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      accessibilityLabel={tr(title)}
      onPress={onPress}
      style={{ minHeight: 70, borderRadius: radius.r16, backgroundColor: color.CARD, borderWidth: selected ? 2 : 1, borderColor: color[selected ? 'ACC' : 'LINE'], paddingVertical: selected ? 9 : 10, paddingHorizontal: selected ? 13 : 14, flexDirection: 'row', alignItems: 'center', gap: 12, boxShadow: selected ? shadow.card : undefined }}
    >
      <View style={{ width: 22, height: 22, borderRadius: 11, borderWidth: selected ? 7 : 2, borderColor: color[selected ? 'ACC' : 'DASH'] }} />
      <View style={{ flex: 1, gap: 3 }}>
        <Txt size={18}>{title}</Txt>
        <Txt size={13} lh={1.4} color="MUT">
          {desc}
        </Txt>
      </View>
    </Pressable>
  );
}
