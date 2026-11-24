/**
 * 문구 표. 한국어 원문(design/data/screens.json의 화면 글)이 키이고, 영어판은 en.ts에 둔다.
 * Txt는 문자열이면 자동으로 여기서 찾아 바꾸므로 화면 코드는 한국어 원문을 그대로 쓴다.
 * 표에 없는 문구는 원문 그대로 나온다.
 */
import { create } from 'zustand';

import { en } from './en';

export type Lang = 'ko' | 'en';

export const useLang = create<{ lang: Lang; setLang: (l: Lang) => void }>((set) => ({
  lang: 'ko',
  setLang: (lang) => set({ lang }),
}));

const TABLES: Record<Lang, Record<string, string>> = { ko: {}, en };

/** 지금 언어로 바꾼다 */
export function tr(text: string, lang: Lang = useLang.getState().lang): string {
  return TABLES[lang][text] ?? text;
}
