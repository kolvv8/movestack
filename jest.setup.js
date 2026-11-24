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
