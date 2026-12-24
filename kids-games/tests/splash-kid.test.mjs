import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const read = p => fs.readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const app = read('js/app.js'), life = read('js/life.js');
const parts = life.slice(life.indexOf('const KID_SKIN'), life.indexOf('\n};') + 3);
const draw = app.slice(app.indexOf('function splashKid'), app.indexOf('(function boot'));
const { splashKid, P } = vm.runInNewContext(`${parts}\n${draw}\n({ splashKid, P: KID_PARTS })`, { Art: { shade: s => s } });

test('the opening page shows the child that was chosen, and both before a choice', () => {
  const girl = splashKid(false), boy = splashKid(true), both = splashKid(null);
  for (const [svg, g, b] of [[girl, true, false], [boy, false, true], [both, true, true]]) {
    assert.equal(svg.includes(P.hairFrontGirl) && svg.includes(P.dress), g);
    assert.equal(svg.includes(P.hairFrontBoy) && svg.includes(P.tee), b);
    assert.equal(svg.split('sp-balloons').length, 2);
  }
});

test('the splash asks splashKid for both only while nothing was chosen', () => {
  assert.match(app, /splashKid\(Gender\.chosen \? Gender\.boy : null\)/);
});

test('the version in the app is the version of the Android build', () => {
  const gradle = read('native/android/app/build.gradle').match(/versionName "([^"]+)"/)[1];
  assert.equal(read('js/billing.js').match(/VERSION: '([^']+)'/)[1], gradle);
});
