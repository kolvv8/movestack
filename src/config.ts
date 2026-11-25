/** 앱 설정. 링크 도메인은 여기 하나만 고친다 (프로젝트 규칙 "서버와 배포") */
export const APP_LINK_HOST = 'movestackapp.xyz';

export const roomLink = (code: string) => `${APP_LINK_HOST}/room/${code}`;

/**
 * API 주소. 기본은 api.movestackapp.xyz, 로컬 서버로 시험할 때만 EXPO_PUBLIC_API_URL로 바꾼다
 * (예: EXPO_PUBLIC_API_URL=http://localhost:10000 npx expo start --web)
 */
export const API_URL = process.env.EXPO_PUBLIC_API_URL || `https://api.${APP_LINK_HOST}`;

/** 예시 방 코드 */
export const DEMO_ROOM = 'K7Q2MX';
