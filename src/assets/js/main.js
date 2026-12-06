// Connects the small scripts to the page. Each part runs only where its elements exist.

import { pickLanguage, rememberLanguage, savedLanguage } from './lang.js';
import { validateContact, buildMailto } from './form.js';
import { setUpPlayer } from './sonata/player.js';
import { setUpSound } from './browse-melody.js';

// 1. Remember the language when a language link is used. The link itself is not blocked.
for (const link of document.querySelectorAll('a[data-lang]')) {
  link.addEventListener('click', () => rememberLanguage(link.dataset.lang));
}

// 2. Start page: open the language chosen on an earlier visit. On a first visit nothing is
//    chosen for the visitor: the page stays and shows its three language links.
//    replace() keeps the start page out of the Back button's history.
if (document.documentElement.hasAttribute('data-start')) {
  const chosen = pickLanguage(savedLanguage());
  if (chosen) location.replace(`/${chosen}/index.html`);
}

// 3. Contact form: check the input, show messages at the fields, then open the mail program.
const form = document.querySelector('form[data-contact]');
if (form) {
  const messages = JSON.parse(form.dataset.messages);
  form.hidden = false;
  document.querySelector('[data-no-script]').hidden = true;

  form.addEventListener('submit', (event) => {
    event.preventDefault(); // nothing is ever sent to the site
    const fields = {
      name: form.elements.name.value,
      email: form.elements.email.value,
      message: form.elements.message.value,
    };
    const errors = validateContact(fields);

    // Last field first, so that the keyboard focus ends on the first wrong field.
    for (const name of ['message', 'email', 'name']) {
      const input = form.elements[name];
      const error = errors[name];
      form.querySelector(`[data-error-for="${name}"]`).textContent = error ? messages[error] : '';
      input.setAttribute('aria-invalid', error ? 'true' : 'false');
      if (error) input.focus();
    }

    if (Object.keys(errors).length === 0) {
      const address = `${form.dataset.user}@${form.dataset.domain}`;
      // A mail link opened "in this window" starts the mail program and leaves the page as it is.
      window.open(buildMailto(address, fields, form.dataset.subject), '_self');
    }
  });
}

// 4. Rating melody: the chart gets a working Play button.
const score = document.querySelector('figure.score');
if (score) setUpPlayer(score);

// 5. Sound while browsing: the switch in the header. It is off until the visitor presses it.
const soundSwitch = document.querySelector('[data-sound]');
if (soundSwitch) setUpSound(soundSwitch);
