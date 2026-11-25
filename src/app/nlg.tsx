import { useState } from 'react';
import { View } from 'react-native';

import { ensureGuest } from '@/api/session';
import { Row, WideButton } from '@/components/Bits';
import { TextButton } from '@/components/Buttons';
import { LoginSheet } from '@/components/LoginSheet';
import { Screen } from '@/components/Screen';
import { Txt } from '@/components/Txt';
import { PoseFigure } from '@/figures/PoseFigure';
import { useScreen } from '@/nav/useScreen';
import { color } from '@/theme/tokens';

/** 0-3 로그인. Apple, Google, 카카오, 이메일, 가입 없이 둘러보기. 5-1은 게스트만이라 로그인 버튼은 안내 시트를 띄운다 (5-2에서 연결) */
export default function Login() {
  const nav = useScreen('nlg');
  const [sheet, setSheet] = useState(false);
  const open = () => setSheet(true);
  // 가입 없이 시작: 게스트를 만들고(서버에 닿지 못하면 예시 데이터로 계속) 첫 실행으로
  const guest = () => {
    void ensureGuest();
    nav.press('mfr');
  };
  return (
    <Screen overlay={<LoginSheet visible={sheet} onClose={() => setSheet(false)} onStart={guest} />}>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10 }}>
        <View style={{ width: 220, height: 220, borderRadius: 110, backgroundColor: color.GRY, alignItems: 'center', justifyContent: 'flex-end', overflow: 'hidden' }}>
          <PoseFigure move="star" height={190} tone="INK" />
        </View>
        <Txt size={44} lh={1} track={0.02} style={{ paddingTop: 8 }}>
          MOVE STACK
        </Txt>
        <Txt size={15} color="MUT">
          곡에 맞춰 무브를 쌓아 끝까지 추기
        </Txt>
      </View>
      <WideButton label="Apple로 계속하기" bg="INK" fg="WHITE" onPress={open} />
      <WideButton label="Google로 계속하기" border="line" onPress={open} />
      <WideButton label="카카오로 계속하기" bg="KAKAO" onPress={open} />
      <WideButton label="이메일로 로그인" border="ink" onPress={() => nav.press('nle')} />
      <Row justify="space-between">
        <TextButton label="처음 왔다면 가입하기" tone="ACC" onPress={() => nav.press('nsu')} />
        <TextButton label="가입 없이 둘러보기" onPress={guest} />
      </Row>
      <Txt size={13} lh={1.5} color="MUT" align="center">
        계속하면 이용약관과 개인정보 처리방침에 동의하게 됩니다
      </Txt>
    </Screen>
  );
}
