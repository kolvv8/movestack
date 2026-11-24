import { useState } from 'react';

import { DividerText, Radio, Row } from '@/components/Bits';
import { PrimaryButton, SecondaryButton, TextButton } from '@/components/Buttons';
import { LoginSheet } from '@/components/LoginSheet';
import { Screen } from '@/components/Screen';
import { TextField } from '@/components/TextField';
import { TopBar } from '@/components/TopBar';
import { useScreen } from '@/nav/useScreen';

/** 0-4 이메일 로그인 */
export default function EmailLogin() {
  const nav = useScreen('nle');
  const [sheet, setSheet] = useState(false);
  const [keep, setKeep] = useState(true);
  return (
    <Screen gap={12} overlay={<LoginSheet visible={sheet} onClose={() => setSheet(false)} onStart={() => nav.press('mfr')} />}>
      <TopBar title="이메일로 로그인" onBack={nav.back} />
      <TextField label="이메일" placeholder="name@example.com" keyboardType="email-address" autoComplete="email" />
      <TextField label="비밀번호" placeholder="8자 이상" password onToggleShow={() => nav.press('t13')} autoComplete="password" />
      <Row justify="space-between">
        <Radio label="로그인 상태 유지" value={keep} onChange={setKeep} />
        <TextButton label="비밀번호 찾기" tone="ACC" size={14} onPress={() => setSheet(true)} />
      </Row>
      <PrimaryButton label="로그인" onPress={() => setSheet(true)} />
      <DividerText>계정이 없다면</DividerText>
      <SecondaryButton label="가입하기" onPress={() => nav.press('nsu')} />
    </Screen>
  );
}
