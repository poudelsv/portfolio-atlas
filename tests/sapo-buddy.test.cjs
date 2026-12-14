const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { test } = require('node:test');
const { runInNewContext } = require('node:vm');

test('sapo starts tucked away and can be released or returned to the Airbus', () => {
  const speech = { textContent: '', offsetWidth: 220, offsetHeight: 64, style: {} };
  const attributes = new Set();
  const main = { querySelectorAll: () => [] };
  const button = { append() {}, setAttribute() {}, addEventListener() {}, matches: () => false };
  const elements = {
    button,
    '.sapo-buddy-puppet': { cloneNode: () => ({ querySelector: () => ({ remove() {} }) }) },
    '.sapo-buddy-speech': speech,
  };
  const buddy = {
    dataset: {},
    offsetWidth: 48,
    offsetHeight: 84,
    querySelector: selector => elements[selector],
    addEventListener() {},
    hasAttribute: name => attributes.has(name),
    toggleAttribute: (name, enabled) => enabled ? attributes.add(name) : attributes.delete(name),
  };
  buddy.removeAttribute = name => {
    attributes.delete(name);
    if (name === 'data-stowed') delete buddy.dataset.stowed;
  };
  const plane = {
    setAttribute(name, value) { this[name] = value; },
    addEventListener(name, callback) { this[name] = callback; },
  };
  const planeSpeech = { textContent: '', setAttribute() {} };
  const timers = [];
  const document = {
    querySelector: selector => ({ main, '.dock-row': { before() {} } })[selector] || null,
    documentElement: { clientWidth: 390 },
    body: { append() {} },
    createElement: tag => ({ button: plane, span: planeSpeech, div: buddy })[tag],
    createRange: () => ({}),
    addEventListener() {},
  };

  runInNewContext(readFileSync(join(__dirname, '../dist/sapo-buddy.js'), 'utf8'), {
    document,
    performance,
    window: { innerHeight: 844, addEventListener() {} },
    innerWidth: 390,
    innerHeight: 844,
    matchMedia: () => ({ matches: true, addEventListener() {} }),
    getComputedStyle: () => ({ visibility: 'visible' }),
    sessionStorage: { getItem: () => JSON.stringify({ ambientIndex: 3 }) },
    MutationObserver: class { observe() {} },
    ResizeObserver: class { observe() {} },
    requestAnimationFrame: () => 1,
    setTimeout: callback => timers.push(callback),
    clearTimeout() {},
  });

  assert.equal(plane['aria-expanded'], 'false');
  assert.equal(buddy.dataset.stowed, '');
  assert.equal(buddy.inert, true);
  assert.equal(speech.textContent, '');
  timers[0]();
  assert.equal(planeSpeech.textContent, 'Press this to bring me out and in');

  plane.click();
  assert.equal(plane['aria-expanded'], 'true');
  assert.equal(planeSpeech.textContent, '');
  timers.at(-1)();
  assert.equal(speech.textContent, 'I am here to be annoying or helpful...depends on you hehe');
  assert.ok(attributes.has('data-speech-placed'));

  plane.click();
  assert.equal(plane['aria-expanded'], 'false');
  assert.equal(buddy.dataset.stowed, '');
  assert.equal(buddy.inert, true);
  assert.equal(speech.textContent, '');
  timers.at(-1)();
  assert.equal(speech.textContent, '');
  assert.equal(planeSpeech.textContent, 'Press this to bring me out and in');

  plane.click();
  assert.equal(plane['aria-expanded'], 'true');
  assert.equal(buddy.dataset.stowed, undefined);
  assert.equal(buddy.inert, false);
  assert.equal(planeSpeech.textContent, '');
});
