const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { test } = require('node:test');
const { runInNewContext } = require('node:vm');

test('sapo says the new line automatically without a click', () => {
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
  const timers = [];
  const document = {
    querySelector: selector => selector === 'main' ? main : null,
    documentElement: { clientWidth: 390 },
    body: { append() {} },
    createElement: () => buddy,
    createRange: () => ({}),
    addEventListener() {},
  };

  runInNewContext(readFileSync(join(__dirname, '../dist/sapo-buddy.js'), 'utf8'), {
    document,
    performance,
    window: { innerHeight: 844, addEventListener() {} },
    innerWidth: 390,
    innerHeight: 844,
    matchMedia: () => ({ addEventListener() {} }),
    getComputedStyle: () => ({ visibility: 'visible' }),
    sessionStorage: { getItem: () => JSON.stringify({ ambientIndex: 3 }) },
    MutationObserver: class { observe() {} },
    ResizeObserver: class { observe() {} },
    requestAnimationFrame: () => 1,
    setTimeout: callback => timers.push(callback),
    clearTimeout() {},
  });

  assert.equal(speech.textContent, '');
  timers[0]();
  assert.equal(speech.textContent, 'I am here to be annoying or helpful...depends on you hehe');
  assert.ok(attributes.has('data-speech-placed'));
});
