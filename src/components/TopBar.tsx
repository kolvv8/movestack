import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';

import { Chevron } from '@/components/Icons';
import { Txt } from '@/components/Txt';
import { useTr } from '@/i18n';
import { color, layout } from '@/theme/tokens';

type Tone = 'light' | 'dark';

/** 뒤로, 닫기, 나가기를 모두 맡는 하나의 버튼. 왼쪽 위 44px 원 안의 < (README) */
export function BackButton({ onPress, tone = 'light' }: { onPress: () => void; tone?: Tone }) {
  const tr = useTr();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={tr('뒤로')}
      onPress={onPress}
      style={({ pressed }) => ({
        width: layout.touch,
        height: layout.touch,
        borderRadius: layout.touch / 2,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: color[tone === 'dark' ? 'CHIP' : 'CARD'],
        borderWidth: tone === 'dark' ? 0 : 1,
        borderColor: color.LINE,
        opacity: pressed ? 0.7 : 1,
      })}
    >
      <Chevron tone={tone === 'dark' ? 'WHITE' : 'INK'} />
    </Pressable>
  );
}

type TopBarProps = {
  title?: string;
  onBack?: () => void;
  /** 오른쪽 보조 글 (15px MUT) 또는 요소 */
  right?: ReactNode;
  tone?: Tone;
};

/** 상단 줄: 높이 44, 3열 (왼쪽 뒤로, 가운데 제목 18, 오른쪽 보조 글 15) */
export function TopBar({ title, onBack, right, tone = 'light' }: TopBarProps) {
  return (
    <View style={{ height: layout.touch, flexDirection: 'row', alignItems: 'center' }}>
      <View style={{ flex: 1, alignItems: 'flex-start' }}>{onBack ? <BackButton onPress={onBack} tone={tone} /> : null}</View>
      {title ? (
        <Txt size={18} color={tone === 'dark' ? 'WHITE' : 'INK'} numberOfLines={1} accessibilityRole="header">
          {title}
        </Txt>
      ) : null}
      <View style={{ flex: 1, alignItems: 'flex-end' }}>
        {typeof right === 'string' ? (
          <Txt size={15} color={tone === 'dark' ? 'DMU' : 'MUT'}>
            {right}
          </Txt>
        ) : (
          right
        )}
      </View>
    </View>
  );
}
