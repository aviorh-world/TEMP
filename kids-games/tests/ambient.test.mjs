import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const src = fs.readFileSync(new URL('../js/ambient.js', import.meta.url), 'utf8');
function setup(enabled = true) {
  const timers = new Map(), nodes = [], classes = new Set(['on']);
  const noop = () => {};
  const param = () => ({ setValueAtTime: noop, exponentialRampToValueAtTime: noop, cancelScheduledValues: noop });
  const node = () => {
    const n = { gain: param(), frequency: {}, detune: {}, connect(target) { this.dest = target; }, disconnect() { this.dest = null; }, start: noop, stop: noop };
    nodes.push(n);
    return n;
  };
  const sound = { on: true, ctx: { currentTime: 0, createGain: node, createBiquadFilter: node, createOscillator: node }, master: node(), init: noop };
  const doc = { addEventListener: noop };
  const setTimer = (fn, ms) => { const id = Symbol(); timers.set(id, { fn, ms }); return id; };
  const A = vm.runInNewContext(src + '\nAmbient', {
    Store: { get: () => enabled, set: noop }, Sound: sound, document: doc,
    $: () => ({ classList: { contains: k => classes.has(k) } }), $$: () => [],
    setTimeout: setTimer, setInterval: setTimer, clearTimeout: id => timers.delete(id), clearInterval: id => timers.delete(id)
  });
  return { A, timers, nodes, classes, sound };
}

test('intro ends, disconnects its audio bus, and does not loop', () => {
  const { A, timers, nodes, sound } = setup();
  A.start(); assert(A.playing); assert.equal(A.out.dest, sound.master);
  const out = A.out;
  timers.get(A.endTimer).fn(); assert.equal(A.playing, false);
  const fade = [...timers.values()].find(t => t.ms === 450);
  fade.fn(); assert.equal(out.dest, null);
  const count = nodes.length;
  A.start(); assert.equal(nodes.length, count);
});

test('leaving splash cuts the audio immediately; gameplay chimes still reach master', () => {
  const { A, nodes, sound, classes } = setup();
  A.start(); const out = A.out;
  classes.add('out'); A.stop(0); assert.equal(out.dest, null);
  A.toggle(); A.toggle(); assert.equal(A.playing, false);
  const count = nodes.length;
  A.chime(2); assert(nodes.slice(count).some(n => n.dest === sound.master));
});

test('intro respects saved music off and global mute', () => {
  const { A, sound } = setup(false);
  A.start(); assert.equal(A.playing, false);
  sound.on = false;
  A.toggle(); assert.equal(A.playing, false);
});
