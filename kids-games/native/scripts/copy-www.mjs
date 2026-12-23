import { cpSync, mkdirSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const native = join(here, '..');
const site = join(native, '..');
const www = join(native, 'www');
rmSync(www, { recursive: true, force: true });
mkdirSync(www, { recursive: true });
for (const name of ['index.html', 'privacy.html', 'styles.css', 'life.css', 'art.css', 'js', 'audio', 'fonts', 'art']) {
  cpSync(join(site, name), join(www, name), { recursive: true });
}
console.log('copied site to native/www');
