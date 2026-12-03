/* global jest */
jest.mock('react-native-safe-area-context', () => require('react-native-safe-area-context/jest/mock').default);
jest.mock('react-native-worklets', () => require('react-native-worklets/lib/module/mock'));

// Reanimated 4의 공식 목은 Jest에서 JSReanimated 초기화 중 멈춘다. 앱이 쓰는 부분만 흉내 낸다
jest.mock('react-native-reanimated', () => {
  const { View } = require('react-native');
  const anim = { duration: () => anim, delay: () => anim, springify: () => anim, damping: () => anim };
  class Keyframe {
    duration() {
      return this;
    }
  }
  const value = (v) => ({ value: v, get: () => v, set: () => undefined });
  const ease = () => ease;
  return {
    __esModule: true,
    default: { View },
    FadeIn: anim,
    FadeOut: anim,
    SlideInDown: anim,
    SlideOutDown: anim,
    ZoomIn: anim,
    Keyframe,
    Easing: { out: ease, cubic: ease },
    useReducedMotion: () => false,
    useSharedValue: value,
    useAnimatedStyle: (fn) => fn(),
    withDelay: (_d, v) => v,
    withTiming: (v) => v,
  };
});

// 진동: 테스트에서는 울리지 않는다
jest.mock('expo-haptics', () => ({
  __esModule: true,
  impactAsync: jest.fn(() => Promise.resolve()),
  ImpactFeedbackStyle: { Light: 'light', Medium: 'medium', Heavy: 'heavy' },
}));

// 음원: 테스트에서는 소리를 내지 않는다. 플레이어가 재생되지 않으므로 박 시계는 잠깐 기다린 뒤 혼자 간다
jest.mock('expo-audio', () => {
  const player = {
    playing: false,
    isLoaded: false,
    currentTime: 0,
    play: jest.fn(),
    pause: jest.fn(),
    seekTo: jest.fn(() => Promise.resolve()),
    setPlaybackRate: jest.fn(),
    muted: false,
    remove: jest.fn(),
  };
  return {
    __esModule: true,
    useAudioPlayer: () => player,
    setAudioModeAsync: jest.fn(() => Promise.resolve()),
  };
});

// 기기 저장소: 메모리로 흉내 낸다
jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));
jest.mock('expo-secure-store', () => {
  const store = new Map();
  return {
    __esModule: true,
    getItemAsync: jest.fn(async (k) => store.get(k) ?? null),
    setItemAsync: jest.fn(async (k, v) => void store.set(k, v)),
    deleteItemAsync: jest.fn(async (k) => void store.delete(k)),
  };
});

// 서버: 테스트는 서버에 닿지 않는다 (서버를 쓰는 테스트는 fetch를 직접 흉내 낸다)
global.fetch = jest.fn(() => Promise.reject(new Error('테스트에서는 서버에 닿지 않습니다')));
