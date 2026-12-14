import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const src = name => fs.readFileSync(new URL(`../js/${name}.js`, import.meta.url), 'utf8');
const doc = { addEventListener() {}, getElementById() { return null; } };
const values = () => ({ get: (_key, fallback) => fallback, set() {} });

test('paid unlock uses the current platform and rejects an absent or outdated store price', async () => {
  let calls = 0, price = '', lookedUp;
  const Capacitor = { isNativePlatform: () => true, getPlatform: () => 'android' };
  const store = { get(id, platform) {
    lookedUp = [id, platform];
    return { getOffer: () => price ? { pricingPhases: [{ price }], order: async () => { calls++; } } : null };
  } };
  const B = vm.runInNewContext(src('billing') + '\nBilling', { Capacitor, window: { Capacitor, CdvPurchase: { Platform: { GOOGLE_PLAY: 'play', APPLE_APPSTORE: 'apple' }, store } }, document: doc, Store: values() });
  assert.equal(B.priceLabel(), '');
  await assert.rejects(B.purchase(''));
  price = '₪21.90';
  assert.equal(B.priceLabel(), price);
  assert.deepEqual(lookedUp, ['full_unlock','play']);
  await assert.rejects(B.purchase('₪20.00'));
  assert.equal(calls, 0);
  await B.purchase(price);
  assert.equal(calls, 1);
});

test('fallback never sends text to a native speech plugin without a matching local voice', async () => {
  let voices = [{ lang: 'en-US', localService: false }, { lang: 'es-ES', localService: true }];
  const calls = [];
  const NativeTTS = { getSupportedVoices: async () => ({ voices }), speak: async options => calls.push(options) };
  const Voice = vm.runInNewContext(src('core').split("if ('speechSynthesis' in window) { Voice.find();")[0] + '\nVoice', {
    document: doc, window: { Capacitor: { isNativePlatform: () => true }, NativeTTS }, localStorage: { getItem: () => null }, setTimeout: () => 1
  });
  const say = text => new Promise(res => Voice.localTTS(text, 'en-US', .9, res, Voice.token));
  await say('Never spoken');
  assert.equal(calls.length, 0);
  voices.push({ lang: 'en-US', localService: true, voiceURI: 'local-en' });
  await say('Local only');
  assert.equal(calls[0].voiceURI, 'local-en');
  assert.equal(calls[0].text, 'Local only');
});
