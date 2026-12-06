import test from 'node:test';
import assert from 'node:assert/strict';
import { escapeHtml, fill } from '../../src/templates/html.js';

test('AC-22 text with HTML characters is turned into harmless text', () => {
  assert.equal(
    escapeHtml('<script>alert("x")</script>'),
    '&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;',
  );
  assert.equal(escapeHtml("Tom & 'Jerry'"), 'Tom &amp; &#39;Jerry&#39;');
});

test('AC-22 an ampersand is escaped once, not twice', () => {
  assert.equal(escapeHtml('&lt;'), '&amp;lt;');
});

test('AC-22 values that are not text are escaped as text', () => {
  assert.equal(escapeHtml(1774), '1774');
  assert.equal(escapeHtml(''), '');
});

test('AC-16 markers in a text are replaced by numbers from the data', () => {
  assert.equal(
    fill('{count} contests, highest {highest}', { count: 44, highest: 1774 }),
    '44 contests, highest 1774',
  );
});

test('AC-16 a marker without a value is left visible so the mistake is noticed', () => {
  assert.equal(fill('{unknown} stays', {}), '{unknown} stays');
});
