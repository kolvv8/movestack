import { defineConfig } from 'vitest/config';

// 통합 테스트는 실제 Postgres와 Valkey를 쓴다 (로컬: docker compose up -d, CI: 서비스 컨테이너)
export default defineConfig({
  test: {
    environment: 'node',
    include: ['test/**/*.test.ts'],
    fileParallelism: false,
    testTimeout: 20000,
  },
});
