/**
 * 문구 표. 한국어 원문(design/data/screens.json의 화면 글)이 키이고, 영어판은 en.ts에 둔다.
 * Txt는 문자열이면 자동으로 여기서 찾아 바꾸므로 화면 코드는 한국어 원문을 그대로 쓴다.
 * 숫자나 이름이 들어가는 문구는 틀 문구({n} 같은 자리 표시)로 찾고, 자리에 든 값도 다시 표에서 바꾼다.
 * 표에 없는 문구는 원문 그대로 나온다.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { en, EN_PATTERNS } from './en';

export type Lang = 'ko' | 'en';

/** 웹 주소의 ?lang=en|ko */
function urlLang(): Lang | null {
  try {
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      const q = new URLSearchParams(window.location.search).get('lang');
      if (q === 'en' || q === 'ko') return q;
    }
  } catch {
    // 주소를 읽지 못하면 기기 언어로
  }
  return null;
}

/** 처음 언어: 웹은 주소의 ?lang=en|ko, 그다음 기기 언어. 한국어 기기가 아니면 영어 */
function initialLang(): Lang {
  const q = urlLang();
  if (q) return q;
  try {
    const locale = Intl.DateTimeFormat().resolvedOptions().locale ?? 'ko';
    return locale.toLowerCase().startsWith('ko') ? 'ko' : 'en';
  } catch {
    return 'ko';
  }
}

type LangState = { lang: Lang; /** 설정에서 직접 골랐는가 */ chosen: boolean; setLang: (l: Lang) => void };

/**
 * 지금 언어. 설정에서 고르면 기기에 저장해 다음 실행에도 쓴다 (고른 적이 없으면 늘 기기 언어를 따른다).
 * 웹 주소의 ?lang=은 저장한 값보다 앞선다.
 */
export const useLang = create<LangState>()(
  persist(
    (set) => ({
      lang: process.env.NODE_ENV === 'test' ? 'ko' : initialLang(),
      chosen: false,
      setLang: (lang) => set({ lang, chosen: true }),
    }),
    {
      name: 'movestack.lang',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => ({ lang: s.lang, chosen: s.chosen }),
      merge: (saved, current) => {
        const p = saved as Partial<LangState> | undefined;
        return p?.chosen && p.lang && !urlLang() ? { ...current, lang: p.lang, chosen: true } : current;
      },
    },
  ),
);

type Pattern = { re: RegExp; names: string[]; out: string };

const HANGUL = /[가-힣]/;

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
    // 자리에 든 말을 바꾸지 못했으면 이 틀을 쓰지 않는다 ("새 챌린지"가 "새 Challenge"처럼 섞이지 않게).
    // 사람 이름({name})만은 한글 그대로 둔다 (실제 방의 이름)
    if (p.names.some((n) => n !== 'name' && HANGUL.test(values[n] ?? ''))) continue;
    result = p.out.replace(/\{(\w+)\}/g, (_, n: string) => values[n] ?? '');
    break;
  }
  // '118 BPM, Lv 2, 무브 25개' 같은 꼬리표는 쉼표로 나눈 조각을 하나씩 바꾼다. 못 바꾼 조각이 있으면 통째로 원문
  if (result === undefined && text.includes(', ')) {
    const parts = text.split(', ').map((part) => tr(part, lang));
    if (!parts.some((part) => HANGUL.test(part))) result = parts.join(', ');
  }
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
