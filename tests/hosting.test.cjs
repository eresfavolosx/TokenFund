const { test } = require('node:test');
const assert = require('node:assert/strict');
const { hosting } = require('../firebase.json');

test('the site excludes editor folders and local dependencies', () => {
  assert.equal(hosting.public, 'public');
  for (const pattern of ['**/.*', '**/.idea/**', '**/node_modules/**']) {
    assert.ok(hosting.ignore.includes(pattern), pattern);
  }
});

test('navigation targets, relief photos and the campaign dialog are present', () => {
  const fs = require('node:fs');
  const html = fs.readFileSync('public/index.html', 'utf8');
  const header = html.match(/<header class="fund-top">([\s\S]*?)<\/header>/)[1];
  const links = [...header.matchAll(/href="#([^"]+)"/g)];
  assert.equal(links.length, 9);
  for (const [, id] of links) assert.ok(html.includes('id="' + id + '"'), id);
  const photos = html.match(/<figure class="fund-photos">([\s\S]*?)<\/figure>/)[1];
  const sources = [...photos.matchAll(/src="([^"]+)"/g)];
  assert.equal(sources.length, 3);
  for (const [, file] of sources) assert.ok(fs.existsSync('public/' + file), file);
  assert.ok(html.includes('data-target="#exampleModal"'));
  assert.ok(html.includes('id="exampleModal"'));
});
