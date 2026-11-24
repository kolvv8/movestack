import { useState } from 'react';
import { View } from 'react-native';

import { AppTabBar } from '@/components/AppTabBar';
import { PrimaryButton, SecondaryButton, TextButton } from '@/components/Buttons';
import { BottomSheet } from '@/components/Overlay';
import { Screen } from '@/components/Screen';
import { TopBar } from '@/components/TopBar';
import { Txt } from '@/components/Txt';
import { screenByKey } from '@/data/design';
import { BACK_LABEL } from '@/nav/actions';
import type { ScreenKey } from '@/nav/screenKeys';
import { useScreen } from '@/nav/useScreen';

/**
 * 아직 디자인을 입히지 않은 화면의 임시 틀. screens.json의 이름, 설명, 버튼을 그대로 늘어놓고
 * 버튼 이동은 실제와 똑같이 동작한다. 화면을 만들면 이 틀을 바꾼다.
 */
export function ScreenStub({ k }: { k: ScreenKey }) {
  const def = screenByKey[k];
  const nav = useScreen(k);
  const [sheet, setSheet] = useState(false);
  const [local, setLocal] = useState('');
  if (!def) return null;
  const hasBack = def.buttons.some((b) => b.label === BACK_LABEL);
  const tone = def.dark ? 'dark' : 'light';

  const onPress = (to: string, label: string) => {
    if (nav.press(to)) return;
    if (to === 'lgN') setSheet(true);
    else if (to === 'lgX') setSheet(false);
    else setLocal(label);
  };

  return (
    <Screen
      dark={def.dark}
      tabBar={def.tabBar}
      overlay={
        <>
          {def.tabBar ? <AppTabBar k={k} /> : null}
          <BottomSheet visible={sheet} onClose={() => setSheet(false)}>
            <Txt size={24} lh={1.3}>
              데모에서는 로그인하지 않습니다
            </Txt>
            <PrimaryButton label="가입 없이 시작하기" onPress={() => onPress('mfr', '')} />
            <SecondaryButton label="다른 방법 보기" onPress={() => setSheet(false)} />
          </BottomSheet>
        </>
      }
    >
      <TopBar title={def.name} tone={tone} onBack={hasBack ? () => nav.back() : undefined} right={def.flowId} />
      <Txt size={13} lh={1.5} color={def.dark ? 'DMU' : 'MUT'}>
        {def.note}
      </Txt>
      {local ? (
        <Txt size={13} color="ACC">
          {local}
        </Txt>
      ) : null}
      <View style={{ gap: 8, marginTop: 8 }}>
        {def.buttons
          .filter((b) => b.label !== BACK_LABEL)
          .map((b, i) =>
            b.to.startsWith('t') && /^t\d+$/.test(b.to) ? (
              <TextButton key={i} label={b.label} tone={def.dark ? 'DMU' : 'MUT'} onPress={() => onPress(b.to, b.label)} />
            ) : (
              <SecondaryButton key={i} label={b.label} tone={tone} onPress={() => onPress(b.to, b.label)} />
            ),
          )}
      </View>
    </Screen>
  );
}
