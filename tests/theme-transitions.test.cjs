const { test } = require('node:test');
const assert = require('node:assert/strict');
const { settleTransitions } = require('./theme-transitions.cjs');

test('continues once the browser reports a settled frame', async () => {
  let finished = false;
  await settleTransitions({evaluate: async () => { finished = true; }});
  assert.equal(finished, true);
});

test('propagates browser errors', async () => {
  const page = {evaluate: async () => { throw new Error('page closed'); }};
  await assert.rejects(settleTransitions(page), /page closed/);
});

test('rejects stalled browser frames with the affected route', {timeout: 2000}, async () => {
  const page = {evaluate: () => new Promise(() => {}), url: () => '/unit-1/'};
  await assert.rejects(settleTransitions(page, 25), /25 ms on \/unit-1\//);
});
