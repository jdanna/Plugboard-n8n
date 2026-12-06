import openapiTS, { astToString } from 'openapi-typescript';
import { describe, expect, it } from 'vitest';
import generated from '../nodes/Plugboard/api-types.ts?raw';

/** api-types.ts is generated from the committed API schema (plugboard/openapi.json, copied from Plugboard by `npm run sync:plugboard`): after an API change,
 *  `npm run sync:plugboard` copies the new schema and rewrites it (`npm run gen:api` alone rewrites it). */
describe('api-types.ts', () => {
	it('is generated from the current schema', async () => {
		const schema = new URL('../plugboard/openapi.json', import.meta.url);
		const fresh = astToString(await openapiTS(schema));
		const body = (s: string) => s.replace(/^\/\*\*[\s\S]*?\*\/\s*/, '').trim();
		expect(body(generated)).toBe(body(fresh));
	}, 20_000);
});
