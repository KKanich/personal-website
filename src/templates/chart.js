// Draws the rating history as notes on a five-line staff, and as a table.
// Everything here returns HTML text; nothing runs in the browser.

import { escapeHtml as e, fill } from './html.js';

const LINES = [1800, 1500, 1200, 900, 600]; // the five staff lines, in rating points
const TOP = 80; // y of the top line
const STEP = 40; // distance between two lines
const MIDDLE = TOP + 2 * STEP;
const BOTTOM = TOP + 4 * STEP;

const round = (n) => Number(n.toFixed(1));

// Vertical position of a rating. A higher rating gets a smaller y, because y grows downwards.
export function noteY(rating) {
  return round(TOP + ((LINES[0] - rating) / (LINES[0] - LINES[1])) * STEP);
}

// The numbers shown around the chart and filled into texts.
export function summary(contests) {
  const ratings = contests.map((contest) => contest.newRating);
  return {
    count: contests.length,
    first: contests[0].date,
    last: contests.at(-1).date,
    firstYear: contests[0].date.slice(0, 4),
    lowest: Math.min(...ratings),
    highest: Math.max(...ratings),
    current: ratings.at(-1),
  };
}

// One "system": a staff of the given width with some of the contests on it.
// Each item carries its position in the whole history, so the marked notes can be found.
function system(items, width, marked) {
  const left = 100;
  const right = width - 25;
  const gap = items.length > 1 ? (right - left) / (items.length - 1) : 0;
  const xOf = (k) => round(left + k * gap);
  const yearOf = (item) => item.date.slice(0, 4);
  const parts = [];

  for (const rating of LINES) {
    const y = noteY(rating);
    parts.push(`<line class="line" x1="76" x2="${width - 8}" y1="${y}" y2="${y}"/>`);
    parts.push(`<text x="64" y="${y + 4}" text-anchor="end">${rating}</text>`);
  }

  // The year is written where the system starts and after every bar line.
  items.forEach((item, k) => {
    if (k === 0) {
      parts.push(`<text x="80" y="44">${e(yearOf(item))}</text>`);
    } else if (yearOf(item) !== yearOf(items[k - 1])) {
      const x = round((xOf(k - 1) + xOf(k)) / 2);
      parts.push(`<line class="bar" x1="${x}" x2="${x}" y1="${TOP}" y2="${BOTTOM}"/>`);
      parts.push(`<text x="${round(x + 5)}" y="44">${e(yearOf(item))}</text>`);
    }
  });

  items.forEach((item, k) => {
    const x = xOf(k);
    const y = noteY(item.newRating);
    const stemUp = y > MIDDLE; // as in sheet music: low notes have the stem up, high notes down
    const stemX = round(stemUp ? x + 6.9 : x - 6.9);
    const stemEnd = round(stemUp ? y - 34 : y + 34);
    const peak = item.index === marked.highest ? ' peak' : '';
    parts.push(
      `<g class="tone${peak}" data-i="${item.index}"><title>${e(item.date)}: ${e(item.newRating)}</title>` +
        `<line class="stem" x1="${stemX}" x2="${stemX}" y1="${y}" y2="${stemEnd}"/>` +
        `<ellipse class="note" cx="${x}" cy="${y}" rx="7.5" ry="5.4" transform="rotate(-20 ${x} ${y})"/></g>`,
    );

    if (item.index === marked.highest) {
      parts.push(`<text class="mark mark--peak" x="${x}" y="${round(y - 14)}" text-anchor="middle">${e(item.newRating)}</text>`);
    } else if (item.index === marked.lowest) {
      parts.push(`<text class="mark" x="${x}" y="${round(y + 24)}" text-anchor="middle">${e(item.newRating)}</text>`);
    } else if (item.index === marked.current) {
      parts.push(`<text class="mark" x="${width - 8}" y="${round(y - 14)}" text-anchor="end">${e(item.newRating)}</text>`);
    }
  });

  return parts.join('');
}

// The chart: one long system for wide screens and two shorter ones for phones.
// The stylesheet shows only one of the two layouts.
// savedOn is the day the history was saved; the caption names it, so that "now" has a date.
export function ratingChart(contests, text, savedOn) {
  const numbers = summary(contests);
  const ratings = contests.map((contest) => contest.newRating);
  const marked = {
    lowest: ratings.indexOf(numbers.lowest),
    highest: ratings.indexOf(numbers.highest),
    current: contests.length - 1,
  };
  const items = contests.map((contest, index) => ({ ...contest, index }));
  const half = Math.ceil(items.length / 2);
  const label = e(`${fill(text.chartTitle, numbers)}. ${fill(text.chartSummary, numbers)}`);

  // The ratings travel with the chart, so the player script needs no second data file.
  // The Play button stays hidden until that script runs: without scripts it could do nothing.
  return `<figure class="score" data-ratings="${e(ratings.join(','))}">
<svg class="score__wide" viewBox="0 0 1000 300" role="img" aria-label="${label}">${system(items, 1000, marked)}</svg>
<div class="score__narrow" role="img" aria-label="${label}">
<svg viewBox="0 14 540 280" aria-hidden="true" focusable="false">${system(items.slice(0, half), 540, marked)}</svg>
<svg viewBox="0 14 540 280" aria-hidden="true" focusable="false">${system(items.slice(half), 540, marked)}</svg>
</div>
<p class="actions"><button type="button" class="button" data-play data-stop="${e(text.stop)}" hidden>${e(text.play)}</button><span class="now" data-now></span></p>
<figcaption>${e(fill(text.caption, { ...numbers, savedOn }))}</figcaption>
</figure>`;
}

// The same data as a table, folded away until the visitor opens it.
export function ratingTable(contests, text) {
  const rows = contests
    .map((c) => `<tr><td>${e(c.date)}</td><td>${e(c.name)}</td><td>${e(c.rank)}</td><td>${e(c.newRating)}</td></tr>`)
    .join('');
  return `<details class="data"><summary>${e(text.tableSummary)}</summary>
<table class="results"><thead><tr><th scope="col">${e(text.colDate)}</th><th scope="col">${e(text.colContest)}</th><th scope="col">${e(text.colRank)}</th><th scope="col">${e(text.colRating)}</th></tr></thead>
<tbody>${rows}</tbody></table>
</details>`;
}
