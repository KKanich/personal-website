// Clair de Lune while browsing. After the visitor switches sound on, every press of a button
// and every scroll point that comes into view plays the next notes of the melody.
// Nothing sounds before the visitor has pressed the switch.

import { start, stop, playNotes, isRunning } from './audio.js';
import { isPlaying } from './sonata/player.js';

// What counts as a scroll point: headings, staff rules, table rows, list items and fact rows.
const SCROLL_POINTS = 'main h2, main h3, main .staff, main tbody tr, main li, main dl > div';

// The browser can block storage (private mode). Sound then works, but is not remembered.
function read(store, key) {
  try {
    return store.getItem(key);
  } catch {
    return null;
  }
}
function write(store, key, value) {
  try {
    store.setItem(key, value);
  } catch {
    // nothing to do
  }
}

let on = read(localStorage, 'sound') === 'on'; // the choice from the previous page
let melody = null; // the note groups; the file is fetched once, the first time it is needed

function loadMelody() {
  if (!melody) {
    melody = fetch('/assets/data/melody.json')
      .then((answer) => answer.json())
      .then((file) => file.steps);
  }
  return melody;
}

// Plays the next group of notes and remembers the place, so the next page continues from there.
// fromPress says whether a press caused it; the other cause is scrolling.
async function playNextStep(fromPress) {
  if (!on || isPlaying()) return; // while the rating melody plays, this melody waits
  start();
  const steps = await loadMelody();
  if (!on) return; // switched off while the file was loading
  // A press always gets sound. Scrolling gets it only if the browser already lets sound through;
  // on a newly opened page it may not, and then the melody waits here instead of moving on unheard.
  if (!fromPress && !isRunning()) return;
  const saved = Number(read(sessionStorage, 'melodyStep'));
  const place = Number.isInteger(saved) && saved >= 0 ? saved % steps.length : 0;
  write(sessionStorage, 'melodyStep', String(place + 1));
  playNotes(steps[place].notes);
}

// Tells when a scroll point comes into view. Each point counts once per visit of the page.
function watchScrollPoints() {
  let pageJustOpened = true;
  const watcher = new IntersectionObserver(
    (reports) => {
      const arrived = reports.filter((report) => report.isIntersecting);
      for (const report of arrived) watcher.unobserve(report.target);
      // The first report lists what is on screen when the page opens.
      // Those points make no sound: sound never starts by itself.
      if (pageJustOpened) {
        pageJustOpened = false;
        return;
      }
      if (arrived.length > 0) playNextStep(false);
    },
    { rootMargin: '0px 0px -20% 0px' }, // a point has "arrived" when it is above the lowest fifth of the screen
  );
  for (const point of document.querySelectorAll(SCROLL_POINTS)) watcher.observe(point);
}

export function setUpSound(button) {
  const label = { whenOff: button.textContent, whenOn: button.dataset.off };
  const show = () => {
    button.textContent = on ? label.whenOn : label.whenOff;
    button.classList.toggle('is-on', on);
  };

  button.hidden = false;
  show();

  button.addEventListener('click', () => {
    on = !on;
    write(localStorage, 'sound', on ? 'on' : 'off');
    show();
    if (on) {
      playNextStep(true); // the press that switches sound on is the first one that sounds
    } else {
      stop(); // silence at once
      document.dispatchEvent(new Event('soundoff')); // the rating melody stops too
    }
  });

  // Any other button, and any "show more" line, plays the next notes.
  // The Play button of the rating melody is left out: it starts its own music.
  document.addEventListener('click', (event) => {
    const pressed = event.target.closest('button, summary');
    if (pressed && pressed !== button && !pressed.hasAttribute('data-play')) playNextStep(true);
  });

  watchScrollPoints();
}
