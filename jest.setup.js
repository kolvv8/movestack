/* global jest */
jest.mock('react-native-safe-area-context', () => require('react-native-safe-area-context/jest/mock').default);
jest.mock('react-native-worklets', () => require('react-native-worklets/lib/module/mock'));

// Reanimated 4의 공식 목은 Jest에서 JSReanimated 초기화 중 멈춘다. 앱이 쓰는 부분만 흉내 낸다
jest.mock('react-native-reanimated', () => {
  const { View } = require('react-native');
  const anim = { duration: () => anim, delay: () => anim };
  return {
    __esModule: true,
    default: { View },
    FadeIn: anim,
    FadeOut: anim,
    SlideInDown: anim,
    SlideOutDown: anim,
  };
});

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
    remove: jest.fn(),
  };
  return {
    __esModule: true,
    useAudioPlayer: () => player,
    setAudioModeAsync: jest.fn(() => Promise.resolve()),
  };
});
