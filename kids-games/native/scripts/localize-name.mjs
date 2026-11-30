import { mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const native = join(dirname(fileURLToPath(import.meta.url)), '..');
const names = { default: 'My Games', he: 'המשחקים שלי', es: 'Mis juegos' };

const res = join(native, 'android', 'app', 'src', 'main', 'res');
if (existsSync(res)) {
  const xml = (name) => `<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <string name="app_name">${name}</string>\n    <string name="title_activity_main">${name}</string>\n</resources>\n`;
  writeFileSync(join(res, 'values', 'strings.xml'), xml(names.default));
  mkdirSync(join(res, 'values-he'), { recursive: true });
  mkdirSync(join(res, 'values-es'), { recursive: true });
  writeFileSync(join(res, 'values-he', 'strings.xml'), xml(names.he));
  writeFileSync(join(res, 'values-es', 'strings.xml'), xml(names.es));
}

const ios = join(native, 'ios', 'App', 'App');
if (existsSync(ios)) {
  const plist = (name) => `"CFBundleDisplayName" = "${name}";\n"CFBundleName" = "${name}";\n`;
  mkdirSync(join(ios, 'he.lproj'), { recursive: true });
  mkdirSync(join(ios, 'es.lproj'), { recursive: true });
  mkdirSync(join(ios, 'en.lproj'), { recursive: true });
  writeFileSync(join(ios, 'en.lproj', 'InfoPlist.strings'), plist(names.default));
  writeFileSync(join(ios, 'he.lproj', 'InfoPlist.strings'), plist(names.he));
  writeFileSync(join(ios, 'es.lproj', 'InfoPlist.strings'), plist(names.es));
}
console.log('localized app name');
