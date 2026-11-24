import { Redirect } from 'expo-router';

/** 앱을 열면 스플래시부터 */
export default function Index() {
  return <Redirect href="/spl" />;
}
