// Copies the files this package shares with Plugboard from a checkout of Plugboard's source into plugboard/:
// the API schema (api-types.ts is generated from it), the webhook signature cases and the palette.
// Usage: npm run sync:plugboard   (PLUGBOARD_DIR defaults to ../Plugboard-SaaS)
import { copyFileSync, existsSync } from 'node:fs';
import { join, resolve } from 'node:path';

const root = resolve(process.env.PLUGBOARD_DIR ?? '../Plugboard-SaaS');
const shared = join(root, 'shared-cases');
if (!existsSync(shared)) {
	console.error(`No Plugboard checkout at ${root}: set PLUGBOARD_DIR to one.`);
	process.exit(1);
}
for (const name of ['openapi.json', 'webhook_signatures.json', 'palette.json']) {
	copyFileSync(join(shared, name), join('plugboard', name));
	console.log(`plugboard/${name} ← ${join(shared, name)}`);
}
