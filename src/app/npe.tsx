import { View } from 'react-native';

import { Row } from '@/components/Bits';
import { BottomCTA, SmallButton } from '@/components/Buttons';
import { Card } from '@/components/Card';
import { ChevronRight } from '@/components/Icons';
import { ListCard, ListRow } from '@/components/Lists';
import { toast } from '@/components/Overlay';
import { Screen } from '@/components/Screen';
import { TopBar } from '@/components/TopBar';
import { Txt } from '@/components/Txt';
import { moveByKey } from '@/data/design';
import { PoseFigure } from '@/figures/PoseFigure';
import { useScreen } from '@/nav/useScreen';
import { color, difficultyColor, radius } from '@/theme/tokens';

const PICKED = ['tap', 'wide', 'sway'];

function Value({ text }: { text: string }) {
  return (
    <Row gap={6}>
      <Txt size={15} color="MUT">
        {text}
      </Txt>
      <ChevronRight />
    </Row>
  );
}

/** 8-9 프로필 편집. 이름, 아이디, 소개, 대표 무브를 바꾼다 */
export default function EditProfile() {
  const nav = useScreen('npe');
  const soon = () => toast('프로필 편집은 준비 중입니다');
  return (
    <Screen>
      <TopBar title="프로필 편집" onBack={nav.back} />
      <View style={{ alignItems: 'center', gap: 10, paddingVertical: 6 }}>
        <View style={{ width: 88, height: 88, borderRadius: 44, backgroundColor: color.ACC, alignItems: 'center', justifyContent: 'center' }}>
          <Txt size={34} lh={1} color="WHITE">
            나
          </Txt>
        </View>
        <SmallButton label="사진 바꾸기" variant="outline" onPress={() => nav.press('t1')} />
      </View>
      <Txt size={13} color="MUT">
        프로필
      </Txt>
      <ListCard>
        <ListRow first label="이름" right={<Value text="나" />} onPress={soon} />
        <ListRow label="아이디" right={<Value text="@move_na" />} onPress={soon} />
        <ListRow label="소개" right={<Value text="K팝 커버를 좋아해요" />} onPress={soon} />
      </ListCard>
      <Txt size={13} color="MUT">
        대표 무브
      </Txt>
      <Card padding={12} style={{ paddingHorizontal: 14, flexDirection: 'row', gap: 8 }}>
        {PICKED.map((m) => {
          const c = difficultyColor.light[moveByKey[m]?.difficulty ?? 1];
          return (
            <View key={m} style={{ flex: 1, minWidth: 0, height: 84, borderRadius: radius.r12, backgroundColor: color[c.bg], alignItems: 'center', justifyContent: 'flex-end', overflow: 'hidden' }}>
              <PoseFigure move={m} height={66} tone={c.fg} />
            </View>
          );
        })}
        <View style={{ flex: 1, minWidth: 0, height: 84, borderRadius: radius.r12, borderWidth: 2, borderStyle: 'dashed', borderColor: color.DASH, alignItems: 'center', justifyContent: 'center' }}>
          <Txt size={24} color="MUT">
            +
          </Txt>
        </View>
      </Card>
      <Txt size={13} lh={1.5} color="MUT">
        대표 무브는 프로필에 보입니다. 모은 무브 가운데 세 개까지 고릅니다
      </Txt>
      <BottomCTA primary={{ label: '저장', onPress: () => nav.press('mst') }} />
    </Screen>
  );
}
