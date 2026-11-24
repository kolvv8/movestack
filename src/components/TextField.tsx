import { useState } from 'react';
import { Platform, TextInput, View, type TextInputProps } from 'react-native';

import { SmallButton } from '@/components/Buttons';
import { Txt } from '@/components/Txt';
import { color, font, radius } from '@/theme/tokens';

type Props = Omit<TextInputProps, 'style' | 'placeholderTextColor'> & {
  label?: string;
  /** 비밀번호 칸: 오른쪽에 보기 버튼을 붙인다 */
  password?: boolean;
  showLabel?: string;
};

/** 입력칸: 위에 13px 이름, 높이 52, 모서리 14, CARD 바탕, 1px LINE 테두리 */
export function TextField({ label, password, showLabel = '보기', ...input }: Props) {
  const [shown, setShown] = useState(false);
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
          paddingRight: password ? 6 : 14,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 10,
        }}
      >
        <TextInput
          accessibilityLabel={label}
          placeholderTextColor={color.MUT}
          secureTextEntry={password && !shown}
          autoCapitalize="none"
          style={[
            { flex: 1, height: '100%', fontFamily: font.family, fontSize: 15, color: color.INK, padding: 0 },
            Platform.OS === 'web' && ({ outlineStyle: 'none' } as object),
          ]}
          {...input}
        />
        {password ? <SmallButton label={showLabel} variant="outline" onPress={() => setShown((v) => !v)} /> : null}
      </View>
    </View>
  );
}
