// DB 변경 적용. Render는 배포 직전(preDeployCommand)에 돌린다. 로컬: npm run build && npm run migrate
import { fileURLToPath } from 'node:url';

import { migrate } from 'drizzle-orm/node-postgres/migrator';

import { createDb } from './db';

const url = process.env.DATABASE_URL;
if (!url) throw new Error('DATABASE_URL이 없습니다');
const { db, pool } = createDb(url);
await migrate(db, { migrationsFolder: fileURLToPath(new URL('../drizzle', import.meta.url)) });
await pool.end();
console.log(JSON.stringify({ level: 'info', msg: 'DB 변경 적용 완료' }));
