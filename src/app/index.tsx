import { Redirect } from 'expo-router';

/** 1단계에서는 컴포넌트 모음으로 바로 간다. 2단계에서 스플래시(spl)로 바꾼다 */
export default function Index() {
  return <Redirect href="/dev/components" />;
}
