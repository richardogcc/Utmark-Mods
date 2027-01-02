// Compile only the shipped SDK schema, at build time. The wiki CSP forbids eval.
import { readFileSync } from 'node:fs';
import { Ajv2020 } from 'ajv/dist/2020.js';
import standaloneCode from 'ajv/dist/standalone/index.js';

const schema = new URL('../../sdk/lua/schemas/sky.schema.json', import.meta.url);
export function skySchema() {
  const ajv = new Ajv2020({ strict: false, code: { source: true, esm: true } });
  const validator = ajv.compile(JSON.parse(readFileSync(schema, 'utf8')));
  // Ajv emits this CommonJS helper even in standalone ESM. Let Vite bundle it.
  const source = standaloneCode(ajv, validator).replaceAll('require("ajv/dist/runtime/ucs2length").default', 'unicodeLength');
  if (source.includes('require(')) throw Error('Unexpected dependency in the standalone sky schema');
  return 'import unicodeLength from "ajv/dist/runtime/ucs2length.js";\n' + source;
}
