import { useState } from 'react';
import { View } from 'react-native';

import { joinRoom } from '@/api/room';
import { BottomCTA, SmallButton } from '@/components/Buttons';
import { CodeCells, CodeKeypad, isRoomCode } from '@/components/CodeInput';
import { Screen } from '@/components/Screen';
import { TopBar } from '@/components/TopBar';
import { Txt } from '@/components/Txt';
import { DEMO_ROOM } from '@/config';
import { useScreen } from '@/nav/useScreen';
import { color, radius, shadow } from '@/theme/tokens';

/**
 * 3-0 코드 입력. 영문 대문자와 숫자만 있는 자판. 화면을 나가면 비운다.
 * 들어가기는 그 방에 들어가 로비로 (없는 방, 꽉 찬 방은 알림 띠. 서버에 닿지 못하면 예시 로비)
 */
export default function CodeEntry() {
  const nav = useScreen('nci');
  const [code, setCode] = useState('');
  return (
    <Screen>
      <TopBar title="코드 입력" onBack={nav.back} />
      <Txt size={15} align="center">
        받은 6자리 코드를 넣으세요
      </Txt>
      <CodeCells value={code} />
      <Txt size={13} color="MUT" align="center">
        영문 대문자와 숫자입니다. 헷갈리는 0, O, 1, I는 쓰지 않습니다
      </Txt>
      <CodeKeypad value={code} onChange={setCode} onPaste={() => setCode(DEMO_ROOM)} />
      <Txt size={13} color="MUT">
        최근 들어간 방
      </Txt>
      <View style={{ minHeight: 60, borderRadius: radius.r16, backgroundColor: color.CARD, borderWidth: 1, borderColor: color.LINE, boxShadow: shadow.card, paddingVertical: 8, paddingRight: 10, paddingLeft: 14, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
          <Txt size={16}>지우의 방</Txt>
          <Txt size={13} color="MUT">{`${DEMO_ROOM}, 어제`}</Txt>
        </View>
        <SmallButton label="들어가기" a11yLabel="들어가기 (최근 들어간 방)" variant="outline" onPress={() => nav.press('blb')} />
      </View>
      <BottomCTA
        primary={{ label: '들어가기', disabled: !isRoomCode(code), onPress: () => void joinRoom(code).then((ok) => ok && nav.press('blb')) }} secondary={[{ label: 'QR로 열기', onPress: () => nav.press('blb') }]} />
    </Screen>
  );
}
