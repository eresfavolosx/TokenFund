const { test } = require('node:test');
const assert = require('node:assert/strict');
const { hosting } = require('../firebase.json');

test('the site excludes editor folders and local dependencies', () => {
  assert.equal(hosting.public, 'public');
  for (const pattern of ['**/.*', '**/.idea/**', '**/node_modules/**']) {
    assert.ok(hosting.ignore.includes(pattern), pattern);
  }
});
