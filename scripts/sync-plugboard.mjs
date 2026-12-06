// Copies the files this package shares with Plugboard from a checkout of Plugboard's source into plugboard/:
// the API schema (api-types.ts is generated from it), the webhook signature cases and the palette.
// Usage: npm run sync:plugboard, with PLUGBOARD_DIR set to the checkout (in the environment or in a local .env file).
import { copyFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

if (!process.env.PLUGBOARD_DIR) {
	console.error('Set PLUGBOARD_DIR to a checkout of Plugboard\'s source (in the environment or in .env).');
	process.exit(1);
}
const root = resolve(process.env.PLUGBOARD_DIR);
const shared = join(root, 'shared-cases');
if (!existsSync(shared)) {
	console.error(`No Plugboard checkout at ${root}: set PLUGBOARD_DIR to one.`);
	process.exit(1);
}

// The API schema is copied as it is: Plugboard serves the same file at /api/openapi.json.
copyFileSync(join(shared, 'openapi.json'), join('plugboard', 'openapi.json'));
console.log('plugboard/openapi.json');

// The case files lose their notes (`_doc`, `about`): they name files in Plugboard's source. The tests read only the data.
for (const name of ['webhook_signatures.json', 'palette.json']) {
	const data = JSON.parse(readFileSync(join(shared, name), 'utf8'));
	delete data._doc;
	delete data.about;
	writeFileSync(join('plugboard', name), `${JSON.stringify(data, null, 2)}\n`);
	console.log(`plugboard/${name}`);
}
