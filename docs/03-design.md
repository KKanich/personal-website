# Design

This document describes how the site in [01-requirements.md](01-requirements.md) is built: its pages,
its structure, how languages and sound work, and the decisions behind it. Diagram sources are Mermaid
files in [diagrams/](diagrams/); `npm run diagrams` renders them to the images shown here.

## 1. Sitemap

![Sitemap](diagrams/01-sitemap.png)

| Address | Page | Requirements |
|---|---|---|
| `/` | Start page: three language links; opens by itself only a language chosen before | FR-03 |
| `/{kk,ru,en}/index.html` | Home | FR-01 |
| `/{kk,ru,en}/education.html` | Education | FR-04 |
| `/{kk,ru,en}/achievements.html` | Achievements, rating chart and melody | FR-05, FR-06, FR-07 |
| `/{kk,ru,en}/projects.html` | Projects and plans | FR-09 |
| `/{kk,ru,en}/contact.html` | Contact form, links, privacy statement | FR-10 |
| `/404.html` | Error page in three languages | FR-12 |

Every page has the same file name in each language folder. That is what lets the language selector
link to "the same page in another language" without any lookup table.

## 2. Layout constraints

These follow from the acceptance criteria and hold for every page.

| Constraint | Source |
|---|---|
| Top of every page, in this order: skip link, site name, sound switch, language selector, navigation with five items | AC-02, AC-03, AC-12, AC-18 |
| Home page: name, introduction and language selector fit on the first screen at 375×667 and 1280×720 | AC-01 |
| One column on a phone; nothing wider than the screen from 360 px | AC-10, NFR-01 |
| Navigation targets at least 44 px high on a phone; the current page is marked | AC-11, FR-11 |
| The rating chart takes the full width of the text column; its data table follows it | AC-16 |
| Footer: GitHub link and a link to the privacy statement | AC-15 |

### Wireframes

Low-fidelity wireframes of the home page for a laptop and for a phone. They show placement only, no
style. They were drawn on 6 December 2026 from the constraints above, after the prototype, so they
record the layout more than they guided it. Sources are the SVG files in [wireframes/](wireframes/).

![Wireframe of the home page on a laptop](wireframes/desktop.png)

![Wireframe of the home page on a phone](wireframes/mobile.png)

## 3. Style rules

AC-27 is checked against these rules.

| ID | Rule |
|---|---|
| S-01 | Three colours on the whole site, the chart included: an ivory background, near-black text and one blue accent, the colour of my Codeforces rank. Text contrast is at least 4.5:1. |
| S-02 | Only fonts already on the visitor's device: a serif for headings, a sans-serif for text, a monospace for numbers, dates and handles. |
| S-03 | Straight edges, like piano keys: no rounded cards, no shadows, no gradients. |
| S-04 | The only ornament is a five-line staff rule between sections. |
| S-05 | No stock pictures, icon sets or emoji. The only images are the rating chart and, if I add one, my photo. |
| S-06 | The navigation is a row of keys; the current page is the pressed, dark key. |
| S-07 | Nothing moves when a page loads. Movement happens only while something plays, and not at all when the visitor asked for reduced motion. |

The rating chart is drawn as a score. Each contest is one note on a five-line staff whose lines are
the ratings 600, 900, 1200, 1500 and 1800; a bar line starts each year. The highest rating is the only
blue note. The lowest, highest and current rating are written next to their notes, in the caption and
in the data table, so colour is never the only carrier of meaning. On a phone the score wraps onto two
staves, the way sheet music does, so the notes stay readable.

I judged this look on a static prototype first ([prototype/](prototype/), screenshots in
[screenshots/](screenshots/)) and only then had the pages built.

## 4. Architecture

![Architecture](diagrams/02-architecture.png)

The site is a set of static files. There is no server code and no database.

- **Content** lives in `content/`: one JSON file per language with the same keys, plus
  language-neutral data (`site.json`, `rating.json`, `melody.json`).
- **Templates** in `src/templates/` are plain JavaScript functions that take content and return HTML
  text. Every value passes through one `escapeHtml` function.
- **The build script** `tools/build.js` loads the content, stops if a key is missing in any language,
  renders 15 pages plus the start page and the error page, and copies styles, scripts and `.htaccess`
  into `dist/`.
- **Deployment** is an upload of `dist/` to the `htdocs` folder on InfinityFree. I do it myself.
- **In the browser** the pages work as plain HTML. Scripts are ES modules loaded from the site itself
  and add four things: remembering the language, checking the contact form, playing the rating
  melody, and playing notes while browsing.

Build-time modules:

![Build modules](diagrams/05-class-build.png)

Browser modules:

![Browser modules](diagrams/06-class-browser.png)

JavaScript modules are drawn as classes with the stereotype «module»; their operations are the
exported functions. The functions that hold the logic (`pickLanguage`, `validateContact`,
`buildMailto`, `ratingToNotes`, `noteToFrequency`, `missingKeys`, `escapeHtml`) take values and return
values. They do not touch the page, so unit tests call them directly in Node.

Every page declares a Content-Security-Policy that allows scripts, styles, images and data only from
the site itself. For that reason there are no inline scripts, no inline styles and no `style`
attributes, and the SVG chart is coloured through the stylesheet.

## 5. Language switching

![Language switching](diagrams/03-seq-language-switch.png)

- Each language has its own pre-built pages with the right `<html lang>`, title, description and
  `hreflang` links to the other two languages.
- The language selector is three ordinary links to the same file name in the other folders. A script
  only adds one thing: it saves the chosen language when a link is pressed.
- The start page `/` shows my name and three language links. It runs `pickLanguage`: if a language
  was chosen on an earlier visit, the page replaces itself with that language's home page, so the
  Back button does not return to the start page. Without a saved choice nothing is chosen for the
  visitor and the page waits for a press. The browser's language setting is not read.
- With scripts off, the start page behaves like on a first visit: it shows the three links.
- The start page itself and the error page are marked as Kazakh (`fallbackLanguage` in
  `content/site.json`); the words on them are in all three languages.

## 6. Storage

| Where | Key | Value | Used for | Lifetime |
|---|---|---|---|---|
| `localStorage` | `lang` | `kk`, `ru` or `en` | Opening the site in the chosen language (AC-04) | Until the visitor clears it |
| `localStorage` | `sound` | `on` or `off` | Remembering the sound switch on the next page (AC-19) | Until the visitor clears it |
| `sessionStorage` | `melodyStep` | A number | Continuing the melody where it stopped when the page changes | Until the tab is closed |

Nothing else is stored, nothing is sent to a server, and the site itself sets no cookies. Content and
contest data are files in the repository; GitHub is the backup.

## 7. Rating melody and sound while browsing

![Rating melody](diagrams/04-seq-rating-playback.png)

**Data.** The rating history is a snapshot of the public Codeforces data for my handle, saved in
`content/rating.json`. The build turns it into an SVG chart and a data table inside the page. The
browser never contacts Codeforces.

**Mapping.** `ratingToNotes` places the ratings on a five-note (pentatonic) scale in D-flat major, the
key of Clair de Lune, across three octaves. The lowest rating gets the lowest note, the highest rating
the highest, and a higher rating never gets a lower note (AC-17).

**Sound.** `audio.js` produces notes with the browser's Web Audio oscillators. No audio file exists.
The rating melody and the browsing notes use the same module.

![Rating player states](diagrams/08-state-rating-player.png)

**Sound while browsing.** `content/melody.json` holds bars 1–8 of Clair de Lune as 46 steps; each step
lists the notes that begin together. With sound switched on, each press and each set point reached by
scrolling plays the next step. The build copies the file to `assets/data/`, and the browser fetches it only after the
visitor switches sound on.

- A press is a click on any button or fold-out line. Switching sound on is itself the first press.
  The Play button of the rating melody is left out, because it starts its own music.
- A set point lies every 120 px down the page (`STEP_PX` in `scroll-points.js`), wherever the
  headings and tables of that page are. Each counts once per visit of the page, also when I scroll
  back up and down again, and a jump over several points plays one step. The count starts where the
  page opens, so nothing sounds by itself. In the first version the set points were elements of the
  page (headings, table rows, list items); a table then played a note for every row and a long
  paragraph none.
- While the rating melody plays, the browsing melody waits and keeps its place.
- Switching sound off silences everything at once, the rating melody included.

![Browsing sound states](diagrams/07-state-browse-sound.png)

Browsers allow a page to make sound only after the visitor has pressed something on it. Some browsers
carry this permission over to the next page of the same site and some do not, so after a page change
scrolling may stay silent until the first press. I test this in each browser and record the result
in the testing document.

## 8. Design decisions

| ID | Decision | Alternatives I considered | Why I chose it | What it costs |
|---|---|---|---|---|
| D-01 | Pages are generated before upload: one HTML file per page and language | One page that swaps its text with JavaScript; a framework or site generator | The site works with scripts off (AC-26); every page has its own language, title and description (AC-06); the output is plain HTML that I can open and explain; no dependency | 15 files to upload instead of 5; a build step before every upload; switching language reloads the page |
| D-02 | The contact form opens the visitor's mail program with a prepared message | A PHP script on the host that sends the mail; a third-party form service | No server code to attack, no stored personal data, no password for a mail account, no other company involved (NFR-04, NFR-05) | A visitor without a mail program cannot send; I cannot confirm delivery. The GitHub link is the second channel |
| D-03 | The rating history is a saved snapshot | Asking the Codeforces API from the visitor's browser | No request to another domain (NFR-04); the chart is in the HTML and works without scripts and when Codeforces is down | The chart is only as fresh as my last snapshot; updating means a new build and upload |
| D-04 | Sound is synthesised in the browser | Recorded piano samples or an audio file | Nothing to download (NFR-06); no recording whose rights I would need; notes can be played one step at a time (FR-08) | It sounds like a simple synthesiser, not like a real piano |
| D-05 | The chart is SVG written by my own build code | A chart library | No dependency; a short function I can explain; a text alternative comes with it (AC-16) | No zooming or tooltips |
| D-06 | While scrolling, a group of notes plays for every 120 px scrolled down | Elements of the page as set points: headings, table rows and list items (the first version) | The same amount of scrolling gives the same amount of music on every page; the distance is one number I can tune; the counting is a small function with unit tests (AC-19) | A note no longer falls exactly on a heading or a table row |
| D-07 | On a first visit the start page waits for the visitor to choose a language | The browser's language decides, with Kazakh as the fallback (the version first uploaded) | The start page showed its three links for a moment and then opened English before I had pressed anything. A page that offers a choice should not take it away; a browser set to English does not mean the visitor wants English (AC-05) | One more press on the first visit; a returning visitor still sees the start page for a moment before the saved language opens |

## 9. Hosting constraints

Checked on the empty site on 6 December 2026:

- The address `https://24b032134.42web.io` answers over HTTPS.
- InfinityFree puts its own browser check in front of free sites. On the first visit the address
  gained `?i=1` and a cookie named `__test` appeared. This check is the host's, not part of my files.

What follows from it:

| Consequence | How I handle it |
|---|---|
| Tools that are not real browsers cannot read the site (R-06) | Tests against the public address run in a real browser |
| The host sets one cookie that my site neither sets nor reads | NFR-04 is tested on my own files. The privacy statement on the Contact page names the host's cookie |
| The check itself probably needs JavaScript, so AC-26 may only be demonstrable on the built files, not on the public address | Tested after the first upload and recorded as a hosting limitation |
| Whether custom security headers from `.htaccess` are honoured is unknown | The policy is also declared inside each page; the headers are tested after the first upload |

## 10. Reused components and licences

| Component | Where | Licence or owner |
|---|---|---|
| Runtime libraries | — | None. The deployed site contains only files from this repository |
| *Clair de lune*, bars 1–8, as note names | `content/melody.json` | Composition in the public domain; note groups read from Mutopia Project edition 1778, which its typesetter placed in the public domain |
| Codeforces rating history of my account | `content/rating.json` | Public data about my own account |
| Fonts | — | Fonts on the visitor's device; nothing is distributed |
| Playwright, axe-core, Mermaid | Development only | Apache-2.0, MPL-2.0, MIT. Not uploaded |
| Reference sites from the assignment | — | Studied for structure only; nothing copied |

The code of this site is under the MIT licence. Texts and any photo of me stay all rights reserved.
