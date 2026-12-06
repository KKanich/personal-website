import test from 'node:test';
import assert from 'node:assert/strict';
import { LIMITS, validateContact, buildMailto } from '../../src/assets/js/form.js';

const valid = { name: 'A visitor', email: 'visitor@example.org', message: 'Hello' };

test('AC-13 valid input has no errors', () => {
  assert.deepEqual(validateContact(valid), {});
});

test('AC-13 an empty name, an empty message and an empty address each get their own error', () => {
  assert.deepEqual(validateContact({ name: '  ', email: '', message: '\n' }), {
    name: 'nameRequired',
    email: 'emailRequired',
    message: 'messageRequired',
  });
});

test('AC-13 a malformed address is refused', () => {
  for (const email of ['visitor', 'visitor@', '@example.org', 'visitor@example', 'a b@example.org']) {
    assert.deepEqual(validateContact({ ...valid, email }), { email: 'emailInvalid' }, email);
  }
});

test('AC-13 only the wrong field is reported', () => {
  assert.deepEqual(validateContact({ ...valid, message: '' }), { message: 'messageRequired' });
});

test('AC-13 input longer than the limits is refused', () => {
  assert.deepEqual(validateContact({ ...valid, name: 'n'.repeat(LIMITS.name + 1) }), { name: 'nameTooLong' });
  assert.deepEqual(validateContact({ ...valid, message: 'm'.repeat(LIMITS.message + 1) }), {
    message: 'messageTooLong',
  });
  assert.deepEqual(validateContact({ ...valid, message: 'm'.repeat(LIMITS.message) }), {});
});

test('AC-13 missing fields are treated as empty', () => {
  assert.deepEqual(validateContact({}), {
    name: 'nameRequired',
    email: 'emailRequired',
    message: 'messageRequired',
  });
});

test('AC-14 the mail link carries recipient, subject and message', () => {
  const link = buildMailto(
    'owner@example.org',
    { name: 'A visitor', email: 'visitor@example.org', message: 'Hello & welcome?\nSecond line' },
    'Message from the website',
  );
  assert.ok(link.startsWith('mailto:owner@example.org?subject='));
  const query = new URLSearchParams(link.slice(link.indexOf('?') + 1));
  assert.equal(query.get('subject'), 'Message from the website: A visitor');
  assert.equal(query.get('body'), 'Hello & welcome?\nSecond line\n\nA visitor\nvisitor@example.org');
});

test('AC-14 special characters cannot break out of the link', () => {
  const link = buildMailto('owner@example.org', { ...valid, message: 'a&b=c#d é қ' }, 'S');
  const afterQuestionMark = link.slice(link.indexOf('?') + 1);
  assert.equal(afterQuestionMark.split('&').length, 2); // only subject and body
  assert.ok(!afterQuestionMark.includes('#'));
  assert.ok(!afterQuestionMark.includes(' '));
});

test('AC-14 a line break in the name cannot add mail headers', () => {
  const link = buildMailto('owner@example.org', { ...valid, name: 'A\r\nBcc: other@example.org' }, 'S');
  const subject = link.slice(link.indexOf('subject=') + 8, link.indexOf('&body='));
  assert.ok(!/%0A|%0D/i.test(subject));
});
