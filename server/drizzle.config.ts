import { defineConfig } from 'drizzle-kit';

// DB 변경 파일 만들기: npm run db:generate (DB에 붙지 않고 schema.ts와 drizzle/를 비교한다)
export default defineConfig({
  dialect: 'postgresql',
  schema: './src/db/schema.ts',
  out: './drizzle',
});
