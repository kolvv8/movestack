import { PrimaryButton, SecondaryButton } from '@/components/Buttons';
import { BottomSheet } from '@/components/Overlay';
import { Txt } from '@/components/Txt';

/**
 * 로그인 안내 시트 (로그인, 이메일 로그인, 회원가입 공통). 2단계 데모에서는 로그인하지 않고 가입 없이 시작으로 이끈다.
 * 5-2단계에서 실제 로그인을 붙이면 없앤다.
 */
export function LoginSheet({ visible, onClose, onStart }: { visible: boolean; onClose: () => void; onStart: () => void }) {
  return (
    <BottomSheet visible={visible} onClose={onClose}>
      <Txt size={24} lh={1.3} style={{ paddingTop: 6 }}>
        데모에서는 로그인하지 않습니다
      </Txt>
      <Txt size={15} lh={1.55} color="MUT">
        가입과 로그인은 화면만 준비했습니다. 가입 없이 시작하면 모든 화면을 볼 수 있습니다
      </Txt>
      <PrimaryButton label="가입 없이 시작하기" onPress={onStart} />
      <SecondaryButton label="다른 방법 보기" onPress={onClose} />
    </BottomSheet>
  );
}
