/** 앱 설정. 링크 도메인은 여기 하나만 고친다 (CLAUDE.md "서버와 배포") */
export const APP_LINK_HOST = 'movestackapp.xyz';

export const roomLink = (code: string) => `${APP_LINK_HOST}/room/${code}`;

/** 예시 방 코드 */
export const DEMO_ROOM = 'K7Q2MX';
