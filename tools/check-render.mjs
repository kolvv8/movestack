// render.yaml(Blueprint)을 Render의 공식 스키마로 검사한다 (CI용). 스키마를 못 받으면 경고만 하고 넘어간다.
import fs from 'node:fs';

import Ajv2020 from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';
import YAML from 'yaml';

const SCHEMA_URL = 'https://render.com/schema/render.yaml.json';

let schema;
try {
  const res = await fetch(SCHEMA_URL, { signal: AbortSignal.timeout(15000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  schema = await res.json();
} catch (err) {
  console.warn(`Blueprint 스키마를 받지 못해 검사를 건너뜁니다: ${err.message}`);
  process.exit(0);
}

const ajv = new Ajv2020({ strict: false, allErrors: true });
addFormats(ajv);
const validate = ajv.compile(schema);
const doc = YAML.parse(fs.readFileSync('render.yaml', 'utf8'));
if (!validate(doc)) {
  console.error('render.yaml이 Blueprint 스키마에 맞지 않습니다:');
  for (const e of validate.errors.slice(0, 20)) console.error(`  ${e.instancePath || '/'} ${e.message}`);
  process.exit(1);
}
const names = [...(doc.databases ?? []), ...(doc.services ?? [])].map((s) => s.name);
console.log(`Blueprint 검사 통과: ${names.join(', ')}`);
