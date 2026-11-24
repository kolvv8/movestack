import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { Txt } from '@/components/Txt';
import { tr } from '@/i18n';
import { color, radius } from '@/theme/tokens';

/** 방 코드에 쓰는 글자: 영문 대문자와 숫자, 헷갈리는 0, O, 1, I 제외. 32자 */
export const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'.split('');
export const CODE_LENGTH = 6;

export const isRoomCode = (s: string) => s.length === CODE_LENGTH && [...s].every((c) => CODE_CHARS.includes(c));

/** 코드 칸 6개. 다음에 채울 칸은 2px ACC 테두리 */
export function CodeCells({ value }: { value: string }) {
  return (
    <View accessibilityLabel={tr(`방 코드 ${value || '비어 있음'}`)} style={{ flexDirection: 'row', gap: 6 }}>
      {Array.from({ length: CODE_LENGTH }, (_, i) => {
        const next = i === value.length;
        return (
          <View
            key={i}
            style={{
              flex: 1,
              height: 58,
              borderRadius: radius.r12,
              backgroundColor: color.CARD,
              borderWidth: next ? 2 : 1,
              borderColor: color[next ? 'ACC' : 'LINE'],
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Txt size={30} lh={1}>
              {value[i] ?? ''}
            </Txt>
          </View>
        );
      })}
    </View>
  );
}

/** 코드 자판: 32키와 붙여넣기, 지우기. 6자리까지 채운다 */
export function CodeKeypad({ value, onChange, onPaste }: { value: string; onChange: (v: string) => void; onPaste: () => void }) {
  // 칸 너비 = (전체 - 간격 5개) / 6. 두 칸짜리 키는 칸 둘과 간격 하나 (CSS grid-column: span 2와 같게)
  const [width, setWidth] = useState(0);
  const cell = (width - GAP * (COLS - 1)) / COLS;
  const key = (label: string, onPress: () => void, wide = false) => (
    <Pressable
      key={label}
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => ({
        width: width ? (wide ? cell * 2 + GAP : cell) : undefined,
        flexGrow: width ? 0 : wide ? 2 : 1,
        height: 44,
        borderRadius: radius.r10,
        backgroundColor: color[pressed ? 'GRY' : 'CARD'],
        borderWidth: 1,
        borderColor: color.LINE,
        alignItems: 'center',
        justifyContent: 'center',
      })}
    >
      <Txt size={wide ? 14 : 17} lh={1}>
        {label}
      </Txt>
    </Pressable>
  );
  const keys = [
    ...CODE_CHARS.map((c) => key(c, () => value.length < CODE_LENGTH && onChange(value + c))),
    key('붙여넣기', onPaste, true),
    key('지우기', () => onChange(value.slice(0, -1)), true),
  ];
  // 6열 그리드: 32키는 5줄 하고 2개, 마지막 줄에 붙여넣기와 지우기가 두 칸씩
  const rows: (typeof keys)[] = [];
  let col = 0;
  keys.forEach((k, i) => {
    if (col === 0) rows.push([]);
    rows[rows.length - 1]?.push(k);
    col = (col + (i >= CODE_CHARS.length ? 2 : 1)) % COLS;
  });
  return (
    <View style={{ gap: GAP }} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
      {rows.map((r, i) => (
        <View key={i} style={{ flexDirection: 'row', gap: GAP }}>
          {r}
        </View>
      ))}
    </View>
  );
}

const COLS = 6;
const GAP = 6;
