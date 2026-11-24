import { View } from 'react-native';

import { PrimaryButton, SecondaryButton } from '@/components/Buttons';
import { Screen } from '@/components/Screen';
import { BackButton } from '@/components/TopBar';
import { Txt } from '@/components/Txt';
import { useScreen } from '@/nav/useScreen';
import { color, radius } from '@/theme/tokens';

const FIXES = ['머리부터 발끝까지 점선 안에 들어오게 서세요', '폰에서 2m쯤 뒤로 가세요', '밝은 곳에서, 등 뒤에 창이 없게 서세요'];

/** 11-4 전신 인식 실패. 자리 잡기에서 몸이 다 보이지 않을 때 무엇을 고칠지 세 줄로 알려 준다 */
export default function BodyNotFound() {
  const nav = useScreen('nfb');
  return (
    <Screen dark gap={12}>
      <View style={{ height: 44, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <BackButton tone="dark" onPress={nav.back} />
        <Txt size={18} color="WHITE" style={{ flex: 1 }}>
          자리 잡기
        </Txt>
        <View style={{ paddingVertical: 4, paddingHorizontal: 12, borderRadius: radius.pill, backgroundColor: color.ACC }}>
          <Txt size={13} lh={1.3} color="WHITE">
            인식 실패
          </Txt>
        </View>
      </View>
      {/* 자리 잡기 점선 틀. 카메라가 붙으면(4단계) 이 뒤에 전면 카메라 화면이 깔린다 */}
      <View style={{ flex: 1, minHeight: 240, alignItems: 'center', paddingVertical: 12 }}>
        <View style={{ flex: 1, width: '62%', maxWidth: 250, maxHeight: 400, borderRadius: radius.r30, borderWidth: 3, borderStyle: 'dashed', borderColor: color.ACL, alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 16 }}>
          <View style={{ paddingVertical: 4, paddingHorizontal: 12, borderRadius: radius.pill, backgroundColor: color.DK }}>
            <Txt size={14} lh={1.3} color="WHITE">
              발이 보이지 않아요
            </Txt>
          </View>
        </View>
      </View>
      <View style={{ borderRadius: radius.r22, backgroundColor: color.DK, padding: 16, gap: 10 }}>
        <Txt size={22} color="WHITE">
          전신이 다 보이지 않아요
        </Txt>
        {FIXES.map((t, i) => (
          <View key={t} style={{ flexDirection: 'row', alignItems: 'baseline', gap: 12 }}>
            <Txt size={20} color="ACC" style={{ width: 14 }}>
              {String(i + 1)}
            </Txt>
            <Txt size={15} lh={1.45} color="WHITE" style={{ flex: 1 }}>
              {t}
            </Txt>
          </View>
        ))}
        <View style={{ gap: 8, paddingTop: 4 }}>
          <PrimaryButton label="다시 맞추기" onPress={() => nav.press('fixStart')} />
          <SecondaryButton label="점수 없이 연습하기" tone="dark" onPress={() => nav.press('prac')} />
        </View>
      </View>
    </Screen>
  );
}
