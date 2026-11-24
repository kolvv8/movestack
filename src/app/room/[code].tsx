import { Redirect, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { app } from '@/state/app';

/**
 * 방 링크(movestackapp.xyz/room/코드, movestack://room/코드)를 열면 스플래시, 소개, 로그인을 건너뛰고
 * 방 초대(ninv)로 간다. 가입 없이 이름만 정해 게스트로 들어간다 (README "이동")
 */
export default function RoomLink() {
  const { code } = useLocalSearchParams<{ code: string }>();
  useState(() => app().set({ invited: true, role: 'fan', duel: false }));
  return <Redirect href={{ pathname: '/ninv', params: { code: code ?? '' } }} />;
}
