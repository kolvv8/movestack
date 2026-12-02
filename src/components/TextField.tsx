import { useState } from 'react';
import { Platform, TextInput, View, type TextInputProps } from 'react-native';

import { SmallButton } from '@/components/Buttons';
import { Txt } from '@/components/Txt';
import { useTr } from '@/i18n';
import { color, font, radius } from '@/theme/tokens';

type Props = Omit<TextInputProps, 'style' | 'placeholderTextColor'> & {
  label?: string;
  /** 비밀번호 칸: 오른쪽 보기 버튼으로 가렸다 보였다 한다 */
  password?: boolean;
  /** 보기 버튼을 눌렀을 때 더 할 일 */
  onToggleShow?: () => void;
  /** 오른쪽 작은 버튼 (아이디 확인 같은) */
  action?: { label: string; onPress: () => void };
};

/** 입력칸: 위에 13px 이름, 높이 52, 모서리 14, CARD 바탕, 1px LINE 테두리 */
export function TextField({ label, password, onToggleShow, action, placeholder, ...input }: Props) {
  const tr = useTr();
  const [shown, setShown] = useState(false);
  // 비밀번호 칸: 보이는 동안은 숨기기 (빈 칸에서도 눌렀는지 알 수 있게)
  const right = password ? { label: shown ? '숨기기' : '보기', onPress: () => (setShown((v) => !v), onToggleShow?.()) } : action;
  return (
    <View style={{ gap: 6 }}>
      {label ? (
        <Txt size={13} color="MUT">
          {label}
        </Txt>
      ) : null}
      <View
        style={{
          height: 52,
          borderRadius: radius.r14,
          backgroundColor: color.CARD,
          borderWidth: 1,
          borderColor: color.LINE,
          paddingLeft: 14,
          paddingRight: right ? 6 : 14,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 10,
        }}
      >
        <TextInput
          accessibilityLabel={label ? tr(label) : undefined}
          placeholder={placeholder ? tr(placeholder) : undefined}
          placeholderTextColor={color.MUT}
          secureTextEntry={password && !shown}
          autoCapitalize="none"
          style={[
            { flex: 1, height: '100%', fontFamily: font.family, fontSize: 15, color: color.INK, padding: 0 },
            Platform.OS === 'web' && ({ outlineStyle: 'none' } as object),
          ]}
          {...input}
        />
        {right ? <SmallButton label={right.label} variant="outline" onPress={right.onPress} /> : null}
      </View>
    </View>
  );
}
