/**
 * 사용자 이름 규칙 (앱의 입력칸과 서버 검증이 함께 쓴다).
 * 앞뒤 공백을 지우고 가운데 공백은 하나로, 1~12자, 줄바꿈 같은 제어 문자는 안 된다.
 */
export const NAME_MAX = 12;

export function cleanName(raw: string): string | null {
  // eslint-disable-next-line no-control-regex
  if (/[\u0000-\u001f\u007f]/.test(raw)) return null;
  const name = raw.trim().replace(/\s+/g, ' ');
  if (name.length < 1 || [...name].length > NAME_MAX) return null;
  return name;
}

/** 게스트 기본 이름: "게스트 {번호}" (로비 예시 "게스트 4"와 같은 꼴) */
export const guestName = (n: number) => `게스트 ${n}`;

/** API가 돌려주는 내 정보 */
export type Me = { id: string; name: string; rankOptIn: boolean };
