import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { noteY, summary, ratingChart, ratingTable } from '../../src/templates/chart.js';

const contests = [
  { name: 'Round A', date: '2023-11-24', rank: 900, newRating: 442 },
  { name: 'Round B', date: '2023-12-10', rank: 300, newRating: 1200 },
  { name: 'Round <C> & D', date: '2024-02-01', rank: 50, newRating: 1774 },
  { name: 'Round E', date: '2024-03-05', rank: 400, newRating: 1732 },
];

const text = {
  chartTitle: 'Rating history',
  chartSummary: '{count} contests, lowest {lowest}, highest {highest}, current {current}',
  caption: 'From {first} to {last}',
  tableSummary: 'As a table',
  colDate: 'Date',
  colContest: 'Contest',
  colRank: 'Place',
  colRating: 'Rating',
};

test('AC-16 the summary gives the lowest, highest and current rating', () => {
  assert.deepEqual(summary(contests), {
    count: 4,
    first: '2023-11-24',
    last: '2024-03-05',
    firstYear: '2023',
    lowest: 442,
    highest: 1774,
    current: 1732,
  });
});

test('AC-16 a higher rating is drawn higher on the staff', () => {
  // In SVG the y value grows downwards, so "higher on the page" means a smaller y.
  assert.ok(noteY(1774) < noteY(1732));
  assert.ok(noteY(1732) < noteY(442));
  assert.equal(noteY(1800), 80); // top line
  assert.equal(noteY(600), 240); // bottom line
});

test('AC-16 the chart draws one note per contest in the wide and in the phone layout', () => {
  const html = ratingChart(contests, text);
  assert.equal(html.match(/class="note"/g).length, contests.length * 2);
});

test('AC-16 the caption is the last thing in the figure, where HTML allows it', () => {
  assert.match(ratingChart(contests, text), /<\/figcaption>\s*<\/figure>$/);
});

test('AC-16 the chart labels the lowest, highest and current rating', () => {
  const html = ratingChart(contests, text);
  for (const label of ['>442<', '>1774<', '>1732<']) assert.ok(html.includes(label), label);
});

test('AC-16 the chart carries its numbers as a text alternative', () => {
  const html = ratingChart(contests, text);
  assert.ok(
    html.includes('aria-label="Rating history. 4 contests, lowest 442, highest 1774, current 1732"'),
  );
  assert.ok(html.includes('<figcaption>From 2023-11-24 to 2024-03-05</figcaption>'));
});

test('AC-16 the caption can name the day the history was saved, so that "now" has a date', () => {
  const dated = { ...text, caption: 'Now {current}, as of {savedOn}' };
  const html = ratingChart(contests, dated, '2024-03-06');
  assert.ok(html.includes('<figcaption>Now 1732, as of 2024-03-06</figcaption>'));
});

test('AC-16 a new year starts with a bar line and its year', () => {
  const html = ratingChart(contests, text);
  assert.ok(html.includes('class="bar"'));
  assert.ok(html.includes('>2023<'));
  assert.ok(html.includes('>2024<'));
});

test('AC-16 a single contest still draws its note', () => {
  const html = ratingChart([contests[0]], text);
  assert.equal(html.match(/class="note"/g).length, 2);
  assert.ok(!html.includes('NaN'));
});

test('AC-16 the table lists every contest with date, name, place and rating', () => {
  const html = ratingTable(contests, text);
  assert.equal(html.match(/<tr>/g).length, contests.length + 1); // plus the header row
  assert.ok(html.includes('<td>2023-11-24</td><td>Round A</td><td>900</td><td>442</td>'));
  assert.ok(html.includes('<summary>As a table</summary>'));
});

test('AC-22 a contest name with HTML characters is shown as text', () => {
  const html = ratingTable(contests, text);
  assert.ok(html.includes('Round &lt;C&gt; &amp; D'));
  assert.ok(!html.includes('<C>'));
});

test('AC-16 the saved rating history is complete and in time order', async () => {
  const file = new URL('../../content/rating.json', import.meta.url);
  const { contests: saved } = JSON.parse(await readFile(file, 'utf8'));
  assert.ok(saved.length > 0);
  for (const [i, contest] of saved.entries()) {
    assert.match(contest.date, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(Number.isInteger(contest.newRating));
    assert.ok(contest.name.length > 0);
    if (i > 0) assert.ok(contest.date >= saved[i - 1].date, `contest ${i} is out of order`);
  }
});
