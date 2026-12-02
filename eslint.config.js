// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

/** 디자인 규칙 (design/README.md "지켜야 할 규칙"): 하드코딩한 색 금지, 13px 미만 글자 금지, 가운뎃점 금지 */
const designRules = {
  'no-restricted-syntax': [
    'error',
    {
      selector: "Literal[value=/^#(?:[0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/]",
      message: '색은 src/theme/tokens.ts의 토큰만 씁니다',
    },
    {
      selector: 'Literal[value=/^(?:rgba?|hsla?|oklch)\\(/]',
      message: '색은 src/theme/tokens.ts의 토큰만 씁니다 (투명도는 alpha())',
    },
    {
      selector: 'TemplateElement[value.raw=/(?:#[0-9a-fA-F]{6}|rgba?\\()/]',
      message: '색은 src/theme/tokens.ts의 토큰만 씁니다',
    },
    {
      selector: "Property[key.name='fontSize'][value.type='Literal'][value.value<13]",
      message: '13px 미만 글자는 쓰지 않습니다',
    },
    {
      selector: 'Literal[value=/\\u00B7/]',
      message: '가운뎃점(U+00B7)은 쓰지 않습니다',
    },
    {
      selector: 'JSXText[value=/\\u00B7/]',
      message: '가운뎃점(U+00B7)은 쓰지 않습니다',
    },
  ],
};

module.exports = defineConfig([
  expoConfig,
  {
    // 서버와 웹은 각자 린트 설정을 쓴다 (server/eslint.config.js)
    ignores: ['dist/*', 'design/*', 'tools/.cache/*', 'coverage/*', 'server/**', 'web/**', 'tools/web-audit/**'],
  },
  {
    files: ['src/**/*.{ts,tsx}', 'shared/**/*.ts'],
    // 토큰 파일과, 기대값으로 색을 적는 테스트는 뺀다
    ignores: ['src/theme/**', 'src/**/__tests__/**'],
    rules: designRules,
  },
  {
    // 테스트는 화면 70장을 키로 불러오려고 require를 쓴다
    files: ['src/**/__tests__/**'],
    rules: { '@typescript-eslint/no-require-imports': 'off' },
  },
]);
