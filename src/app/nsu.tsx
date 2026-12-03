import { useState } from 'react';
import { Linking, View } from 'react-native';

import { BottomCTA } from '@/components/Buttons';
import { Card } from '@/components/Card';
import { Checkbox } from '@/components/Controls';
import { LoginSheet } from '@/components/LoginSheet';
import { Screen } from '@/components/Screen';
import { TextField } from '@/components/TextField';
import { touchArea } from '@/components/touch';
import { TopBar } from '@/components/TopBar';
import { APP_LINK_HOST } from '@/config';
import { Txt } from '@/components/Txt';
import { Tap } from '@/components/Tap';
import { useScreen } from '@/nav/useScreen';
import { color } from '@/theme/tokens';

const TERMS = [
  { tag: '필수', label: '만 14세 이상입니다', view: null },
  { tag: '필수', label: '이용약관', view: 'terms' },
  { tag: '필수', label: '개인정보 수집과 이용', view: 'privacy' },
  { tag: '선택', label: '이벤트 소식 받기', view: null },
] as const;

/** 0-5 회원가입. 이메일, 비밀번호, 아이디와 약관 동의 */
export default function SignUp() {
  const nav = useScreen('nsu');
  const [sheet, setSheet] = useState(false);
  const [agree, setAgree] = useState<boolean[]>(TERMS.map(() => false));
  const all = agree.every(Boolean);
  return (
    <Screen overlay={<LoginSheet visible={sheet} onClose={() => setSheet(false)} onStart={() => nav.press('mfr')} />}>
      <TopBar title="회원가입" onBack={nav.back} />
      <TextField label="이메일" placeholder="name@example.com" keyboardType="email-address" autoComplete="off" />
      <TextField label="비밀번호" placeholder="영문과 숫자를 섞어 8자 이상" password autoComplete="off" />
      <TextField label="아이디" placeholder="영문과 숫자" action={{ label: '확인', onPress: () => nav.press('t14') }} />
      <Card padding={0} style={{ paddingVertical: 4, paddingHorizontal: 14 }}>
        <View style={{ minHeight: 46, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Checkbox value={all} onChange={(v) => setAgree(TERMS.map(() => v))} label="전체 동의" />
          <Txt size={15} style={{ flex: 1 }}>
            전체 동의
          </Txt>
        </View>
        {TERMS.map((t, i) => (
          <View key={t.label} style={{ minHeight: 46, flexDirection: 'row', alignItems: 'center', gap: 12, borderTopWidth: 1, borderTopColor: color.LINE }}>
            <Checkbox value={agree[i] ?? false} onChange={(v) => setAgree((a) => a.map((x, j) => (j === i ? v : x)))} label={t.label} />
            <Txt size={15} style={{ flex: 1 }}>
              <Txt size={15} color={t.tag === '필수' ? 'ACC' : 'MUT'}>
                {t.tag}
              </Txt>
              {' '}
              <Txt size={15}>{t.label}</Txt>
            </Txt>
            {t.view ? (
              <Tap fx="fade" accessibilityRole="link" style={touchArea(13, 12)} onPress={() => void Linking.openURL(`https://${APP_LINK_HOST}/${t.view}.html`)}>
                <Txt size={13} color="MUT">
                  보기
                </Txt>
              </Tap>
            ) : null}
          </View>
        ))}
      </Card>
      <BottomCTA primary={{ label: '가입하기', onPress: () => setSheet(true) }} />
    </Screen>
  );
}
