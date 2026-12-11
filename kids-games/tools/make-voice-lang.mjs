// Records the English and Spanish lines with ElevenLabs and saves them to audio/el/<lang>/.
//
//   ELEVENLABS_API_KEY=... node tools/make-voice-lang.mjs            records only lines that have no clip yet
//   node tools/make-voice-lang.mjs --dry-run                           only lists the missing lines
//   ELEVENLABS_API_KEY=... node tools/make-voice-lang.mjs --force    records every line again
//
// Lines come from js/i18n.js (I18n.phrases.en / .es) and js/letter-words.js.
// Safe to run: it never deletes a clip and adds to audio/voices-el.js instead of rewriting it.
// Needs Node and curl only (no browser).
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const AUDIO = path.join(ROOT, 'audio');
const KEY = process.env.ELEVENLABS_API_KEY || 'placeholder';
const MODEL = process.env.MODEL || 'eleven_v3';
const args = new Set(process.argv.slice(2));
const VOICES = {
  en: process.env.VOICE_EN || 'cgSgspJ2msm6clMCkdW9', // Jessica (premade), the same voice as the Hebrew clips
  es: process.env.VOICE_ES || 'U9tZtg3uJtVgXPkvosWR'  // Kate, Voice Library (must be in the account's voices)
};
const MAP_FILE = path.join(AUDIO, 'voices-el.js');

function lines() {
  const ctx = {
    console,
    document: { documentElement: {}, getElementById() { return null; }, title: '' },
    localStorage: { getItem() { return null; }, setItem() {} }
  };
  ctx.window = ctx;
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'js/i18n.js'), 'utf8') + '\n;this.I18n=I18n;', ctx);
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'js/letter-words.js'), 'utf8') + '\n;this.LETTER_WORDS=LETTER_WORDS;', ctx);
  const out = {};
  for (const lang of ['en', 'es']) {
    const set = new Set(Object.values(ctx.I18n.phrases[lang]));
    const pack = ctx.LETTER_WORDS[lang];
    for (const ch of Object.keys(pack)) { set.add(ch); for (const [w] of pack[ch]) set.add(w); }
    out[lang] = [...set]
      .filter(s => s && /[A-Za-zÁÉÍÓÚÜÑáéíóúüñ0-9]/.test(s) && s.length < 240)
      .map(s => s.split(/\s+/).join(' '));
  }
  return out;
}

function readMap() {
  if (!fs.existsSync(MAP_FILE)) return { en: {}, es: {} };
  const src = fs.readFileSync(MAP_FILE, 'utf8');
  const a = src.indexOf('{'), b = src.lastIndexOf('}');
  if (a < 0 || b < a) throw new Error('audio/voices-el.js could not be read. Stopping so it is not overwritten.');
  const m = JSON.parse(src.slice(a, b + 1));
  return { en: m.en || {}, es: m.es || {} };
}

function api(url, body, out) {
  const a = ['-sS', '--fail-with-body', '-X', 'POST', url, '-H', `xi-api-key: ${KEY}`, '-H', 'Content-Type: application/json', '--data-binary', JSON.stringify(body), '-o', out];
  return execFileSync('curl', a, { maxBuffer: 64 << 20 }).toString();
}

const texts = lines();
const map = readMap();
const has = (lang, line) => map[lang][line] && fs.existsSync(path.join(AUDIO, map[lang][line]));
let made = 0, failed = 0;
for (const lang of ['en', 'es']) {
  const missing = texts[lang].filter(l => !has(lang, l));
  console.log(`${lang}: ${texts[lang].length} lines, ${missing.length} without a clip`);
  if (args.has('--dry-run')) { missing.forEach(l => console.log('  ' + l)); continue; }
  const voice = VOICES[lang];
  const dir = path.join(AUDIO, 'el', lang);
  fs.mkdirSync(dir, { recursive: true });
  for (const line of texts[lang]) {
    if (has(lang, line) && !args.has('--force')) continue;
    const name = createHash('sha1').update(`${voice}|${MODEL}|${lang}|${line}`).digest('hex').slice(0, 14) + '.mp3';
    const full = path.join(dir, name);
    if (!fs.existsSync(full) || args.has('--force')) {
      const tmp = full + '.part';
      try {
        api(`https://api.elevenlabs.io/v1/text-to-speech/${voice}?output_format=mp3_44100_64`, {
          text: line, model_id: MODEL, language_code: lang,
          voice_settings: { stability: 0.5, similarity_boost: 0.8, style: 0.3, use_speaker_boost: true }
        }, tmp);
        fs.renameSync(tmp, full);
        made++; process.stdout.write('.');
      } catch (e) {
        failed++; try { fs.unlinkSync(tmp); } catch {}
        console.log(`\nfailed ${lang} "${line}": ${String(e.stdout || e.message).slice(0, 300)}`);
        if (failed > 3 && made === 0) { console.log('Stopping. Check the key, the voice and the model.'); process.exit(1); }
        continue;
      }
    }
    map[lang][line] = `el/${lang}/${name}`;
  }
}
if (!args.has('--dry-run')) {
  fs.writeFileSync(MAP_FILE,
    '/* ElevenLabs (eleven_v3) recordings for English and Spanish, written by tools/make-voice-lang.mjs. See audio/VOICES.md */\nwindow.VOICE_LANG_EL = ' + JSON.stringify(map, null, 1) + ';\n');
  console.log(`\nRecorded ${made} new, ${failed} failed.`);
}
