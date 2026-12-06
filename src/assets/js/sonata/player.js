// Plays the rating history as a melody: one note per contest, in time order.
// The chart is already in the page; this script only adds sound and the highlight.

import { ratingToNotes } from './mapping.js';
import { start, stop, playNotes } from '../audio.js';

const STEP_MS = 180; // time from one note to the next

let timer = null; // set while the melody is playing

export const isPlaying = () => timer !== null;

export function setUpPlayer(figure) {
  const button = figure.querySelector('[data-play]');
  const now = figure.querySelector('[data-now]');
  const notes = ratingToNotes(figure.dataset.ratings.split(',').map(Number));
  const label = { play: button.textContent, stop: button.dataset.stop };

  // Marks the note with this place in the history, or no note at all.
  // The chart is drawn twice (wide and phone layout), so both copies are marked.
  function highlight(index) {
    for (const tone of figure.querySelectorAll('.tone.is-on')) tone.classList.remove('is-on');
    now.textContent = '';
    if (index === null) return;
    const tones = figure.querySelectorAll(`.tone[data-i="${index}"]`);
    for (const tone of tones) tone.classList.add('is-on');
    now.textContent = tones[0].querySelector('title').textContent; // date and rating
  }

  function end() {
    clearInterval(timer);
    timer = null;
    highlight(null);
    button.textContent = label.play;
  }

  button.hidden = false;
  button.addEventListener('click', () => {
    if (isPlaying()) {
      stop(); // silence at once
      end();
      return;
    }
    start();
    let index = 0;
    const step = () => {
      if (index === notes.length) return end();
      playNotes([notes[index]], 0.6);
      highlight(index);
      index += 1;
    };
    button.textContent = label.stop;
    step();
    timer = setInterval(step, STEP_MS);
  });

  // Switching sound off in the header silences everything, this melody included.
  document.addEventListener('soundoff', () => {
    if (isPlaying()) end();
  });
}
