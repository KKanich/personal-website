// Saves the public Codeforces rating history of one account as content/rating.json.
// The site never contacts Codeforces; it uses this saved snapshot.
//
// Usage: node tools/fetch-rating.js <handle>

import { writeFile } from 'node:fs/promises';

const handle = process.argv[2];
if (!handle) {
  console.error('Usage: node tools/fetch-rating.js <handle>');
  process.exit(1);
}

const source = `https://codeforces.com/api/user.rating?handle=${encodeURIComponent(handle)}`;
const answer = await (await fetch(source)).json();
if (answer.status !== 'OK') {
  console.error(`Codeforces answered: ${answer.comment}`);
  process.exit(1);
}

// Keep only what the site shows. Codeforces gives the time in seconds; the site needs a date.
const contests = answer.result
  .map((entry) => ({
    id: entry.contestId,
    name: entry.contestName,
    date: new Date(entry.ratingUpdateTimeSeconds * 1000).toISOString().slice(0, 10),
    rank: entry.rank,
    oldRating: entry.oldRating,
    newRating: entry.newRating,
  }))
  .sort((a, b) => a.date.localeCompare(b.date));

const snapshot = { handle, source, savedOn: new Date().toISOString().slice(0, 10), contests };
await writeFile('content/rating.json', `${JSON.stringify(snapshot, null, 2)}\n`);
console.log(`Saved ${contests.length} contests to content/rating.json`);
