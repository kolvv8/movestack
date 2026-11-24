import { useState, type ReactNode } from 'react';
import { View } from 'react-native';

import { BpmRangeSlider } from '@/components/BpmRangeSlider';
import { BottomCTA, PrimaryButton, SecondaryButton, SmallButton, TextButton } from '@/components/Buttons';
import { Card, DarkCard, TipBox } from '@/components/Card';
import { CodeCells, CodeKeypad } from '@/components/CodeInput';
import { Checkbox, Chip, LevelToggle, Segmented, Toggle, type Level } from '@/components/Controls';
import { Bell } from '@/components/Icons';
import { ChecklistRow, ListCard, ListRow, StepList } from '@/components/Lists';
import { ChartStrip, DifficultyLegend, MoveTile, type ChartSection } from '@/components/Move';
import { BottomSheet, EmptyState, toast } from '@/components/Overlay';
import { Avatar, RankRow } from '@/components/People';
import { JudgeBadge, StarRow, StatTile } from '@/components/Score';
import { Screen } from '@/components/Screen';
import { VideoPlaceholder } from '@/components/Stripes';
import { TabBar } from '@/components/TabBar';
import { TextField } from '@/components/TextField';
import { BackButton, TopBar } from '@/components/TopBar';
import { Txt } from '@/components/Txt';
import { charts, moveByKey } from '@/data/design';
import { color, fontSizes, radius, type ColorName } from '@/theme/tokens';

/** 예시 곡 A Lv 2 무브 차트를 구간 줄로 */
const LV2: ChartSection[] = charts.sections.map((s) => ({
  name: s.name,
  blocks: charts.levels['Lv 2'].filter((b) => b.section === s.name).map((b) => ({ beats: b.beats, difficulty: moveByKey[b.move]?.difficulty ?? 1 })),
}));

const SWATCHES: ColorName[] = ['INK', 'MUT', 'LINE', 'CARD', 'BG', 'ACC', 'ACD', 'SOFT', 'DK', 'DK2', 'DMU', 'ACL', 'CHIP', 'GRY', 'DASH', 'WHITE', 'SEG', 'TABOFF', 'TOGGLE_OFF', 'DLINE', 'STRIPE_D1', 'STRIPE_D2', 'STRIPE_L', 'ACL2', 'AV1', 'AV2', 'AV3', 'ME', 'RED', 'KAKAO'];

function Section({ title, children, dark }: { title: string; children: ReactNode; dark?: boolean }) {
  return (
    <View style={{ gap: 10, marginTop: 14 }}>
      <Txt size={13} color="MUT">
        {title}
      </Txt>
      {dark ? <View style={{ backgroundColor: color.DK, borderRadius: radius.r18, padding: 14, gap: 10 }}>{children}</View> : children}
    </View>
  );
}

export default function ComponentGallery() {
  const [seg, setSeg] = useState(2);
  const [levels, setLevels] = useState<Level[]>([1, 2]);
  const [single, setSingle] = useState<Level[]>([2]);
  const [bpm, setBpm] = useState<[number, number]>([90, 130]);
  const [chip, setChip] = useState(0);
  const [on, setOn] = useState(true);
  const [agree, setAgree] = useState(false);
  const [round, setRound] = useState(true);
  const [check, setCheck] = useState([true, true, false]);
  const [code, setCode] = useState('K7Q');
  const [sheet, setSheet] = useState(false);

  return (
    <Screen
      overlay={
        <BottomSheet visible={sheet} onClose={() => setSheet(false)}>
          <Txt size={24} lh={1.3} style={{ paddingTop: 6 }}>
            데모에서는 로그인하지 않습니다
          </Txt>
          <Txt size={15} lh={1.55} color="MUT">
            가입과 로그인은 화면만 준비했습니다. 가입 없이 시작하면 모든 화면을 볼 수 있습니다
          </Txt>
          <PrimaryButton label="가입 없이 시작하기" onPress={() => setSheet(false)} />
          <TextButton label="다른 방법 보기" onPress={() => setSheet(false)} />
        </BottomSheet>
      }
    >
      <TopBar title="컴포넌트 모음" onBack={() => toast('뒤로 버튼을 눌렀어요')} right="1단계" />

      <Section title="글꼴: MoveStack (Anton + Black Han Sans), 굵기 400">
        <Txt size={30} lh={1.1} track={0.02}>
          MOVE STACK 무브 스택
        </Txt>
        <Txt size={16} lh={1.5}>
          곡에 맞춰 무브를 쌓아 끝까지 추기. 118 BPM, Lv 2, 4,700점
        </Txt>
        <View style={{ gap: 2 }}>
          {fontSizes.map((s) => (
            <Txt key={s} size={s} lh={1.2} numberOfLines={1}>
              {`${s}px 무브 차트 4,700`}
            </Txt>
          ))}
        </View>
      </Section>

      <Section title="색 토큰 (README 표와 추가분)">
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
          {SWATCHES.map((c) => (
            <View key={c} style={{ width: '18%', gap: 2 }}>
              <View style={{ height: 32, borderRadius: radius.r8, backgroundColor: color[c], borderWidth: 1, borderColor: color.LINE }} />
              <Txt size={13} lh={1.2} color="MUT" numberOfLines={1}>
                {c}
              </Txt>
            </View>
          ))}
        </View>
      </Section>

      <Section title="상단 줄과 뒤로 버튼">
        <TopBar title="받은 도전" onBack={() => toast('뒤로')} right="1/4" />
        <TopBar onBack={() => toast('뒤로')} right={<Bell />} />
      </Section>
      <Section title="어두운 화면의 상단 줄" dark>
        <TopBar title="자리 잡기" onBack={() => toast('뒤로')} tone="dark" right="인식 실패" />
        <BackButton onPress={() => toast('뒤로')} tone="dark" />
      </Section>

      <Section title="버튼">
        <PrimaryButton label="시작하기" onPress={() => toast('주 버튼')} />
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <SecondaryButton label="먼저 보기" style={{ flex: 1 }} />
          <SecondaryButton label="구간 연습" style={{ flex: 1 }} />
        </View>
        <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
          <SmallButton label="받기" />
          <SmallButton label="보기" variant="outline" />
          <SmallButton label="참여하기" variant="accent" />
          <SmallButton label="비활성" disabled />
        </View>
        <TextButton label="가입 없이 둘러보기" />
        <TextButton label="8개 모두 보기" tone="ACC" size={14} align="right" />
      </Section>
      <Section title="어두운 화면의 버튼" dark>
        <PrimaryButton label="다시 맞추기" />
        <SecondaryButton label="점수 없이 연습하기" tone="dark" />
        <SmallButton label="팔로우" tone="dark" />
      </Section>

      <Section title="카드">
        <Card>
          <Txt size={20}>예시 곡 A</Txt>
          <Txt size={13} color="MUT">
            118 BPM, 약 1분, 무브 24종
          </Txt>
        </Card>
        <DarkCard>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
            <Avatar letter="지" size={52} tone="AV1" />
            <View style={{ flex: 1 }}>
              <Txt size={20} color="WHITE">
                지우의 도전
              </Txt>
              <Txt size={13} color="DMU">
                2일 남음, 친구 랭킹 1위
              </Txt>
            </View>
          </View>
        </DarkCard>
        <TipBox>
          <Txt size={14} lh={1.5}>
            어려운 무브일수록 점수가 크고 후렴은 2배입니다. 점수가 같으면 최고 콤보가 긴 사람이 앞섭니다
          </Txt>
        </TipBox>
      </Section>

      <Section title="분할 버튼">
        <Segmented options={['나만 보기', '친구', '챌린지에 공개']} value={seg} onChange={setSeg} />
        <Segmented options={['정면', '옆', '뒤']} value={0} onChange={() => {}} height={44} />
      </Section>

      <Section title="레벨 토글 (곡 고르기: 여러 개, Lv 4와 Lv 5는 준비 중)">
        <LevelToggle value={levels} onChange={(l) => setLevels((v) => (v.includes(l) ? v.filter((x) => x !== l) : [...v, l]))} onLockedPress={(l) => toast(`Lv ${l}는 준비 중입니다`)} />
        <LevelToggle variant="segment" value={single} onChange={(l) => setSingle([l])} onLockedPress={(l) => toast(`Lv ${l}는 준비 중입니다`)} />
      </Section>

      <Section title="BPM 범위 슬라이더">
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <Txt size={15}>빠르기</Txt>
          <Txt size={15} color="ACC">{`${bpm[0]} ~ ${bpm[1]} BPM`}</Txt>
        </View>
        <BpmRangeSlider value={bpm} onChange={setBpm} />
      </Section>

      <Section title="칩, 토글, 고르기 상자">
        <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap' }}>
          {['K팝', '비보이', '파워 빼기'].map((c, i) => (
            <Chip key={c} label={c} selected={chip === i} onPress={() => setChip(i)} />
          ))}
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
          <Toggle value={on} onChange={setOn} label="얼굴 가리기" />
          <Toggle value={!on} onChange={(v) => setOn(!v)} label="거울 모드" />
          <Checkbox value={agree} onChange={setAgree} label="전체 동의" />
          <Checkbox value={round} onChange={setRound} shape="round" label="공개 동의" />
        </View>
      </Section>

      <Section title="입력칸">
        <TextField label="이메일" placeholder="name@example.com" keyboardType="email-address" />
        <TextField label="비밀번호" placeholder="8자 이상" password />
      </Section>

      <Section title="목록 줄과 확인 줄">
        <ListCard>
          <ListRow first label="얼굴 가리기" right={<Toggle value={on} onChange={setOn} />} />
          <ListRow label="클립 기본 공개 범위" right="나만 보기" onPress={() => toast('목록 줄')} />
          <ListRow label="저장 공간" sub="저장된 영상 6개, 1.2GB" right={<SmallButton label="지우기" variant="outline" />} />
        </ListCard>
        <ListCard>
          {['사방 2m 안에 부딪힐 것이 없어요', '바닥이 미끄럽지 않아요', '폰이 넘어지지 않게 세워 두었어요'].map((l, i) => (
            <ChecklistRow key={l} first={i === 0} label={l} checked={check[i] ?? false} onPress={() => setCheck((c) => c.map((x, j) => (j === i ? !x : x)))} />
          ))}
        </ListCard>
        <StepList steps={['영상에서 BPM과 무브를 읽습니다', '잘못 읽힌 무브를 고칩니다', '크리에이터에게 확인을 요청합니다']} />
      </Section>

      <Section title="무브 칸 (너비는 박 수에 비례, 그림은 3단계)">
        <View style={{ flexDirection: 'row', gap: 6 }}>
          <MoveTile difficulty={1} beats={2} name="어깨 터치" />
          <MoveTile difficulty={2} beats={1} name="펀치" />
          <MoveTile difficulty={3} beats={2} name="점프 스타" />
          <MoveTile difficulty={4} beats={3} name="점프 턴" selected />
        </View>
        <DifficultyLegend />
        <ChartStrip sections={LV2} />
      </Section>
      <Section title="어두운 화면의 무브 칸과 판정" dark>
        <View style={{ flexDirection: 'row', gap: 6 }}>
          <MoveTile tone="dark" difficulty={1} beats={2} height={64} name="박수" />
          <MoveTile tone="dark" difficulty={2} beats={2} height={64} name="암 웨이브" />
          <MoveTile tone="dark" difficulty={3} beats={2} height={64} name="하이킥" />
          <MoveTile tone="dark" difficulty={4} beats={3} height={64} name="점프 턴" />
        </View>
        <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap' }}>
          <JudgeBadge tone="dark" grade="perfect" />
          <JudgeBadge tone="dark" grade="good" />
          <JudgeBadge tone="dark" grade="off" />
          <JudgeBadge tone="dark" grade="miss" />
        </View>
        <StarRow count={4} />
      </Section>

      <Section title="판정, 별, 숫자">
        <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap' }}>
          <JudgeBadge grade="perfect" />
          <JudgeBadge grade="good" />
          <JudgeBadge grade="off" />
          <JudgeBadge grade="miss" />
          <JudgeBadge grade="unjudged" />
        </View>
        <StarRow count={4} tone="light" size={14} />
        <Card padding={10} style={{ flexDirection: 'row' }}>
          <StatTile value="25" label="무브 수" />
          <StatTile value="24" label="무브 종류" />
          <StatTile value="9" label="어려운 무브" />
        </Card>
        <Txt size={64} lh={1}>
          4,700
        </Txt>
      </Section>

      <Section title="아바타와 순위 줄">
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Avatar letter="지" tone="AV1" />
          <Avatar letter="하" tone="AV2" />
          <Avatar letter="도" tone="AV3" />
          <Avatar letter="T" tone="INK" />
          <Avatar letter="나" tone="ACC" />
        </View>
        <Card padding={0} style={{ overflow: 'hidden' }}>
          <RankRow first row={{ rank: 1, letter: '지', name: '지우', sub: 'Lv 3', value: '5,622', change: '' }} onPress={() => toast('프로필로 갑니다')} />
          <RankRow row={{ rank: 2, letter: '하', name: '하린', sub: 'Lv 3', value: '5,569', change: '+3' }} />
          <RankRow row={{ rank: 10, letter: '로', name: '로아', sub: 'Lv 2', value: '4,826', change: '새로' }} />
          <RankRow row={{ rank: 11, letter: '나', name: '나', sub: 'Lv 2', value: '4,700', change: '', me: true }} />
        </Card>
      </Section>

      <Section title="영상 자리와 빈 상태">
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <VideoPlaceholder style={{ flex: 1, height: 96, borderRadius: radius.r12 }} />
          <VideoPlaceholder tone="dark" style={{ flex: 1, height: 96, borderRadius: radius.r12 }} />
        </View>
        <EmptyState title="참여 중인 챌린지가 없습니다" description="아래 챌린지에 참여하거나, 내 영상으로 새 챌린지를 여세요" />
      </Section>

      <Section title="코드 칸과 자판">
        <CodeCells value={code} />
        <CodeKeypad value={code} onChange={setCode} onPaste={() => setCode('K7Q2MX')} />
      </Section>

      <Section title="하단바">
        <View style={{ height: 110, backgroundColor: color.BG, borderRadius: radius.r18, borderWidth: 1, borderColor: color.LINE }}>
          <TabBar active="home" onPress={(k) => toast(`${k} 탭`)} />
        </View>
      </Section>

      <Section title="바닥 시트와 알림 띠">
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <SmallButton label="시트 열기" onPress={() => setSheet(true)} />
          <SmallButton label="알림 띠" variant="outline" onPress={() => toast('방 링크를 복사했어요')} />
        </View>
      </Section>

      <BottomCTA primary={{ label: '주 버튼은 화면 아래 하나', onPress: () => toast('주 버튼') }} secondary={[{ label: '보조 하나' }, { label: '보조 둘' }]} note="BottomCTA: 주 버튼, 보조 버튼 둘까지, 안내 글" />
    </Screen>
  );
}
