/**
 * 문구 표. 한국어 원문(design/data/screens.json의 화면 글)이 키이고, 영어판은 en.ts에 둔다.
 * Txt는 문자열이면 자동으로 여기서 찾아 바꾸므로 화면 코드는 한국어 원문을 그대로 쓴다.
 * 숫자나 이름이 들어가는 문구는 틀 문구({n} 같은 자리 표시)로 찾고, 자리에 든 값도 다시 표에서 바꾼다.
 * 표에 없는 문구는 원문 그대로 나온다.
 */
import { Platform } from 'react-native';
import { create } from 'zustand';

import { en, EN_PATTERNS } from './en';

export type Lang = 'ko' | 'en';

/** 처음 언어: 웹은 주소의 ?lang=en|ko, 그다음 기기 언어. 한국어 기기가 아니면 영어 */
function initialLang(): Lang {
  try {
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      const q = new URLSearchParams(window.location.search).get('lang');
      if (q === 'en' || q === 'ko') return q;
    }
    const locale = Intl.DateTimeFormat().resolvedOptions().locale ?? 'ko';
    return locale.toLowerCase().startsWith('ko') ? 'ko' : 'en';
  } catch {
    return 'ko';
  }
}

export const useLang = create<{ lang: Lang; setLang: (l: Lang) => void }>((set) => ({
  lang: process.env.NODE_ENV === 'test' ? 'ko' : initialLang(),
  setLang: (lang) => set({ lang }),
}));

type Pattern = { re: RegExp; names: string[]; out: string };

const escape = (s: string) => s.replace(/[.*+?^$()|[\]\\]/g, '\\$&');

/**
 * '무브 {n}개' 같은 틀을 정규식으로. 숫자 자리({n}, {n2})는 숫자만, 나머지는 가장 짧게 맞춘다
 */
function compile([ko, out]: readonly [string, string]): Pattern {
  const names: string[] = [];
  const body = ko
    .split(/(\{\w+\})/)
    .map((part) => {
      const m = /^\{(\w+)\}$/.exec(part);
      if (!m) return escape(part);
      names.push(m[1]!);
      return /^n\d*$/.test(m[1]!) ? '([\\d,.]+)' : '(.+?)';
    })
    .join('');
  return { re: new RegExp(`^${body}$`, 's'), names, out };
}

const PATTERNS: Record<Lang, Pattern[]> = { ko: [], en: EN_PATTERNS.map(compile) };
const TABLES: Record<Lang, Record<string, string>> = { ko: {}, en };
const cache: Record<Lang, Map<string, string>> = { ko: new Map(), en: new Map() };

/** 지금 언어로 바꾼다 */
export function tr(text: string, lang: Lang = useLang.getState().lang): string {
  if (lang === 'ko') return text;
  const exact = TABLES[lang][text];
  if (exact !== undefined) return exact;
  const hit = cache[lang].get(text);
  if (hit !== undefined) return hit;
  let result: string | undefined;
  for (const p of PATTERNS[lang]) {
    const m = p.re.exec(text);
    if (!m) continue;
    const values: Record<string, string> = {};
    p.names.forEach((n, i) => (values[n] = tr(m[i + 1] ?? '', lang)));
    result = p.out.replace(/\{(\w+)\}/g, (_, n: string) => values[n] ?? '');
    break;
  }
  // '118 BPM, Lv 2, 무브 25개' 같은 꼬리표는 쉼표로 나눈 조각을 하나씩 바꾼다
  if (result === undefined && text.includes(', ')) result = text.split(', ').map((part) => tr(part, lang)).join(', ');
  result ??= text;
  if (cache[lang].size > 2000) cache[lang].clear();
  cache[lang].set(text, result);
  return result;
}

/** 훅으로 쓰는 tr: 언어가 바뀌면 다시 그린다 (Txt 밖의 글, 예: 읽어 주는 이름, 입력칸 안내 글) */
export function useTr() {
  const lang = useLang((s) => s.lang);
  return (text: string) => tr(text, lang);
}
