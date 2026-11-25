// Jest 설정. jest-expo 프리셋을 쓰되, 앱과 같게 React Compiler를 켠 채로 변환한다 (app.json experiments.reactCompiler).
// 컴파일러는 렌더 중 계산을 자동으로 기억하므로, 테스트도 같은 변환을 거쳐야 앱에서만 생기는 문제를 잡는다.
const preset = require('jest-expo/jest-preset');

const JS = String.raw`\.[jt]sx?$`;
const [babelJest, options] = preset.transform[JS];

/** @type {import('jest').Config} */
module.exports = {
  preset: 'jest-expo',
  setupFiles: ['./jest.setup.js'],
  // 서버 테스트는 server/에서 Vitest로 돌린다
  testPathIgnorePatterns: ['/node_modules/', '/design/', '/dist/', '/server/', '/web/', '/src/__tests__/variants.ts'],
  testTimeout: 30000,
  transform: {
    ...preset.transform,
    [JS]: [babelJest, { ...options, caller: { ...options.caller, supportsReactCompiler: true } }],
  },
};
