import test from 'node:test';
import assert from 'node:assert/strict';
import { STEP_PX, pointAt, scrollTracker } from '../../src/assets/js/scroll-points.js';

test('AC-19 a set point lies at every fixed distance down the page', () => {
  assert.equal(pointAt(0), 0);
  assert.equal(pointAt(STEP_PX - 1), 0);
  assert.equal(pointAt(STEP_PX), 1);
  assert.equal(pointAt(3.5 * STEP_PX), 3);
});

test('AC-19 above the top of the page there is no set point', () => {
  assert.equal(pointAt(-40), 0); // a phone lets the page bounce above its top
});

test('AC-19 scrolling down reports each new set point once', () => {
  const reached = scrollTracker(0);
  assert.equal(reached(STEP_PX - 1), false);
  assert.equal(reached(STEP_PX), true);
  assert.equal(reached(STEP_PX + 10), false);
  assert.equal(reached(2 * STEP_PX), true);
});

test('AC-19 scrolling back up and down again reports nothing new', () => {
  const reached = scrollTracker(0);
  reached(2 * STEP_PX);
  assert.equal(reached(0), false);
  assert.equal(reached(2 * STEP_PX), false);
  assert.equal(reached(3 * STEP_PX), true);
});

test('AC-19 a page opened in the middle counts from where it is', () => {
  const reached = scrollTracker(5 * STEP_PX + 20);
  assert.equal(reached(5 * STEP_PX + 60), false);
  assert.equal(reached(2 * STEP_PX), false);
  assert.equal(reached(6 * STEP_PX), true);
});

test('AC-19 a jump over several set points is one arrival, so notes do not pile up', () => {
  const reached = scrollTracker(0);
  assert.equal(reached(7 * STEP_PX), true);
  assert.equal(reached(7 * STEP_PX + 1), false);
});
