/**
 * 한국어 조사 고르기: 이름 끝 글자에 받침이 있으면 앞의 것, 없으면 뒤의 것.
 * 예: josa('도윤', '이', '가') → '도윤이', josa('지우', '과', '와') → '지우와'
 * 한글이 아니면(영문 이름) 받침 없음으로 본다.
 */
export function josa(word: string, withFinal: string, withoutFinal: string): string {
  const c = word.charCodeAt(word.length - 1);
  const final = c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28 !== 0;
  return `${word}${final ? withFinal : withoutFinal}`;
}
