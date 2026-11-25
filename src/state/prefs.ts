import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

/** 설정 화면의 켜고 끄기 (기기에 저장해 다음 실행에도 쓴다) */
export type Prefs = {
  face: boolean;
  /** 전체 랭킹에 이름 보이기 (서버의 전체 랭킹 참여와 맞춘다) */
  rankName: boolean;
  challenge: boolean;
  comment: boolean;
  newCh: boolean;
  event: boolean;
  bigGuide: boolean;
  mirror: boolean;
  sound: boolean;
};

export const DEFAULT_PREFS: Prefs = { face: true, rankName: true, challenge: true, comment: true, newCh: true, event: false, bigGuide: true, mirror: true, sound: true };

export const usePrefs = create<Prefs>()(persist(() => DEFAULT_PREFS, { name: 'movestack.prefs', storage: createJSONStorage(() => AsyncStorage) }));

export const setPref = <K extends keyof Prefs>(k: K, v: Prefs[K]) => usePrefs.setState({ [k]: v } as Pick<Prefs, K>);
