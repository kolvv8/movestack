import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

/**
 * 기기 저장소.
 * - 토큰: 앱은 보안 저장소(iOS 키체인, Android 키스토어), 웹은 브라우저 저장소
 * - 그 밖의 값(설정, 올리지 못한 기록): AsyncStorage (웹은 브라우저 저장소)
 * 저장소가 막혀 있어도(사생활 보호 창 등) 앱은 그대로 돌아가야 하므로 오류는 삼킨다.
 */
const TOKEN_KEY = 'movestack.token';
const secure = Platform.OS !== 'web';

export async function loadToken(): Promise<string | null> {
  try {
    return secure ? await SecureStore.getItemAsync(TOKEN_KEY) : await AsyncStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export async function saveToken(token: string | null): Promise<void> {
  try {
    if (secure) {
      if (token) await SecureStore.setItemAsync(TOKEN_KEY, token);
      else await SecureStore.deleteItemAsync(TOKEN_KEY);
    } else if (token) await AsyncStorage.setItem(TOKEN_KEY, token);
    else await AsyncStorage.removeItem(TOKEN_KEY);
  } catch {
    // 저장하지 못하면 다음 실행에 새 게스트가 된다
  }
}

export async function loadJson<T>(key: string): Promise<T | null> {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export async function saveJson(key: string, value: unknown): Promise<void> {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  } catch {
    // 저장하지 못해도 이번 실행에서는 메모리에 있다
  }
}
