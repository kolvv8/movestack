/**
 * 웹(Chrome)의 자동완성 글꼴. Chrome은 자동완성으로 채운 칸을 자기 스타일(시스템 글꼴, 노란 바탕)로 그려서
 * 입력하는 동안 영문 글꼴이 바뀌어 보인다. 채운 뒤에도 MoveStack 글꼴과 CARD 바탕을 지키게 한다.
 * (자동완성 목록 위에 마우스를 올렸을 때의 미리 보기 글자는 Chrome이 막아 두어 바꿀 수 없다)
 */
import { Platform } from 'react-native';

import { color, font } from './tokens';

export function installWebInputStyles() {
  if (Platform.OS !== 'web' || typeof document === 'undefined' || document.getElementById('ms-inputs')) return;
  const el = document.createElement('style');
  el.id = 'ms-inputs';
  el.textContent = [
    `input:-webkit-autofill, input:-webkit-autofill:hover, input:-webkit-autofill:focus {`,
    `  font-family: ${font.family} !important;`,
    `  -webkit-text-fill-color: ${color.INK};`,
    `  caret-color: ${color.INK};`,
    `  -webkit-box-shadow: 0 0 0 1000px ${color.CARD} inset;`,
    `  transition: background-color 600000s 0s;`,
    `}`,
    `input:-webkit-autofill::first-line { font-family: ${font.family} !important; font-size: 15px; }`,
  ].join('\n');
  document.head.appendChild(el);
}
