import type { ReactNode } from 'react';
import { View } from 'react-native';

import { Check } from '@/components/Icons';
import { Txt } from '@/components/Txt';
import { Tap } from '@/components/Tap';
import { color, radius } from '@/theme/tokens';

type Tone = 'light' | 'dark';

/** 번호 단계 목록 (새 챌린지 만들기, 전신 인식 실패, 챌린지 결승) */
export function StepList({ steps, tone = 'light' }: { steps: readonly string[]; tone?: Tone }) {
  return (
    <View style={{ gap: 10 }}>
      {steps.map((s, i) => (
        <View key={s} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: color[tone === 'dark' ? 'CHIP' : 'INK'], alignItems: 'center', justifyContent: 'center' }}>
            <Txt size={14} lh={1} color="WHITE">
              {i + 1}
            </Txt>
          </View>
          <Txt size={15} lh={1.4} color={tone === 'dark' ? 'WHITE' : 'INK'} style={{ flex: 1 }}>
            {s}
          </Txt>
        </View>
      ))}
    </View>
  );
}

/** 확인 줄 (시작 전 확인, 첫 실행, 영상 올리기의 점검 항목) */
export function ChecklistRow({ label, checked, onPress, first, borderless, mark = 'check', large }: { label: string; checked: boolean; onPress?: () => void; first?: boolean; borderless?: boolean; mark?: 'check' | 'dot'; large?: boolean }) {
  const d = large ? 26 : 24;
  return (
    <Tap fx="fade"
      // 누를 수 없는 줄(안내 목록)은 체크 상자로 알리지 않는다
      accessibilityRole={onPress ? 'checkbox' : 'text'}
      accessibilityState={onPress ? { checked } : undefined}
      disabled={!onPress}
      onPress={onPress}
      style={{ minHeight: large ? 52 : borderless ? 44 : 46, flexDirection: 'row', alignItems: 'center', gap: 12, borderTopWidth: first || borderless ? 0 : 1, borderTopColor: color.LINE }}
    >
      <View
        style={{
          width: d,
          height: d,
          borderRadius: d / 2,
          backgroundColor: checked ? color.ACC : 'transparent',
          borderWidth: checked ? 0 : 2,
          borderColor: color.DASH,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {checked ? mark === 'dot' ? <View style={{ width: large ? 10 : 9, height: large ? 10 : 9, borderRadius: 5, backgroundColor: color.WHITE }} /> : <Check size={11} /> : null}
      </View>
      <Txt size={large ? 16 : 15} lh={1.35} style={{ flex: 1 }}>
        {label}
      </Txt>
    </Tap>
  );
}

/** 설정과 목록의 한 줄: 왼쪽 이름(과 보조 글), 오른쪽 요소 */
export function ListRow({ label, sub, right, onPress, first }: { label: string; sub?: string; right?: ReactNode; onPress?: () => void; first?: boolean }) {
  const style = { minHeight: 52, paddingVertical: 8, flexDirection: 'row', alignItems: 'center', gap: 12, borderTopWidth: first ? 0 : 1, borderTopColor: color.LINE } as const;
  const body = (
    <>
      <View style={{ flex: 1, gap: 2 }}>
        <Txt size={16} lh={1.3}>
          {label}
        </Txt>
        {sub ? (
          <Txt size={13} color="MUT">
            {sub}
          </Txt>
        ) : null}
      </View>
      {typeof right === 'string' ? (
        <Txt size={15} color="MUT">
          {right}
        </Txt>
      ) : (
        right
      )}
    </>
  );
  // 누를 동작이 없는 줄은 버튼이 아니다. 비활성 버튼으로 그리면 웹에서 안의 버튼(토글, 바꾸기 등)까지 비활성으로 읽힌다
  return onPress ? (
    <Tap fx="fade" accessibilityRole="button" onPress={onPress} style={style}>
      {body}
    </Tap>
  ) : (
    <View style={style}>{body}</View>
  );
}

/** 목록을 감싸는 카드 (안쪽 위아래 4, 좌우 14) */
export function ListCard({ children }: { children: ReactNode }) {
  return <View style={{ borderRadius: radius.r18, backgroundColor: color.CARD, borderWidth: 1, borderColor: color.LINE, paddingVertical: 4, paddingHorizontal: 14 }}>{children}</View>;
}

/** 숫자 단계 카드 (ACC 숫자 20px와 설명 15px) */
export function NumberedSteps({ steps }: { steps: readonly string[] }) {
  return (
    <View style={{ borderRadius: radius.r18, backgroundColor: color.CARD, borderWidth: 1, borderColor: color.LINE, paddingVertical: 14, paddingHorizontal: 16, gap: 10 }}>
      {steps.map((t, i) => (
        <View key={t} style={{ flexDirection: 'row', alignItems: 'baseline', gap: 12 }}>
          <Txt size={20} color="ACC" style={{ width: 14 }}>
            {String(i + 1)}
          </Txt>
          <Txt size={15} lh={1.45} style={{ flex: 1 }}>
            {t}
          </Txt>
        </View>
      ))}
    </View>
  );
}

/** 라디오 목록 (신고 이유 같은 하나 고르기) */
export function RadioList({ options, value, onChange }: { options: readonly string[]; value: number; onChange: (i: number) => void }) {
  return (
    <ListCard>
      {options.map((o, i) => (
        <Tap fx="fade" key={o} accessibilityRole="radio" accessibilityState={{ checked: i === value }} onPress={() => onChange(i)} style={{ minHeight: 50, flexDirection: 'row', alignItems: 'center', gap: 12, borderTopWidth: i ? 1 : 0, borderTopColor: color.LINE }}>
          <View style={{ width: 22, height: 22, borderRadius: 11, borderWidth: i === value ? 7 : 2, borderColor: color[i === value ? 'ACC' : 'DASH'] }} />
          <Txt size={16} style={{ flex: 1 }}>
            {o}
          </Txt>
        </Tap>
      ))}
    </ListCard>
  );
}
