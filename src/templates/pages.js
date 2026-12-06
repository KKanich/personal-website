// The content of each page. Every function takes the texts of one language and returns HTML text.
// No user-facing text is written here: it all comes from the content files.

import { escapeHtml as e, fill } from './html.js';
import { staffRule } from './layout.js';
import { ratingChart, ratingTable, summary } from './chart.js';

const pageHeading = (text) => `<h1 class="page">${e(text)}</h1>`;
const pairs = (rows) => rows.map((row) => `<div><dt>${e(row.term)}</dt><dd>${e(row.value)}</dd></div>`).join('');
const items = (rows) => rows.map((row) => `<li>${e(row)}</li>`).join('');

function home(text, { lang, site, rating, photo }) {
  const t = text.index;
  // The stylesheet cuts the photo to a square of 160 px, whatever shape the file has.
  const portrait = photo
    ? `<img class="portrait" src="/${e(site.photo)}" alt="${e(t.photoAlt)}" width="160" height="160">\n`
    : '';
  const numbers = summary(rating.contests);
  const glance = t.glance
    .map((row) => `<div><dt>${e(fill(row.value, numbers))}</dt><dd>${e(fill(row.text, numbers))}</dd></div>`)
    .join('');

  return `<section class="intro">
<div>
<h1>${e(t.name)}</h1>
<p class="meta">${e(t.facts)}</p>
<p class="lead">${e(t.lead)}</p>
</div>
<div>
${portrait}<dl class="glance">${glance}</dl>
</div>
</section>
${staffRule()}
<section>
<p class="label">${e(text.rating.label)}</p>
<h2>${e(text.rating.heading)}</h2>
${ratingChart(rating.contests, text.rating, rating.savedOn)}
<p class="actions"><a href="/${e(lang)}/achievements.html#rating">${e(t.ratingMore)}</a></p>
</section>`;
}

function education(text) {
  const t = text.education;
  const schools = t.schools.map((s) => `<li><strong>${e(s.name)}</strong> <span>${e(s.years)}</span></li>`).join('');
  const subjects = t.subjects.map((s) => `<tr><th scope="row">${e(s.name)}</th><td>${e(s.text)}</td></tr>`).join('');

  return `${pageHeading(t.heading)}
<section id="university">
<h2>${e(t.universityHeading)}</h2>
<dl class="pairs">${pairs(t.university)}</dl>
</section>
${staffRule()}
<section id="schools">
<h2>${e(t.schoolsHeading)}</h2>
<ul class="plain">${schools}</ul>
</section>
${staffRule()}
<section id="subjects">
<h2>${e(t.subjectsHeading)}</h2>
<table class="results"><thead><tr><th scope="col">${e(t.colSubject)}</th><th scope="col">${e(t.colTakeaway)}</th></tr></thead>
<tbody>${subjects}</tbody></table>
</section>`;
}

function achievements(text, { rating }) {
  const t = text.achievements;
  const results = t.results
    .map((r) => `<tr><td>${e(r.season)}</td><td>${e(r.contest)}</td><td>${e(r.result)}</td></tr>`)
    .join('');

  return `${pageHeading(t.heading)}
<section id="results">
<p class="label">${e(t.resultsLabel)}</p>
<h2>${e(t.resultsHeading)}</h2>
<table class="results"><thead><tr><th scope="col">${e(t.colSeason)}</th><th scope="col">${e(t.colContest)}</th><th scope="col">${e(t.colResult)}</th></tr></thead>
<tbody>${results}</tbody></table>
</section>
${staffRule()}
<section id="rating">
<p class="label">${e(text.rating.label)}</p>
<h2>${e(text.rating.heading)}</h2>
${ratingChart(rating.contests, text.rating, rating.savedOn)}
${ratingTable(rating.contests, text.rating)}
</section>
${staffRule()}
<section id="piano">
<h2>${e(t.pianoHeading)}</h2>
<p>${e(t.piano)}</p>
</section>
${staffRule()}
<section id="activities">
<h2>${e(t.activitiesHeading)}</h2>
<p>${e(t.activities)}</p>
</section>`;
}

function projects(text) {
  const t = text.projects;
  const list = t.items
    .map(
      (p) => `<article class="project">
<h3>${e(p.name)}</h3>
<dl class="pairs"><div><dt>${e(t.does)}</dt><dd>${e(p.does)}</dd></div><div><dt>${e(t.did)}</dt><dd>${e(p.did)}</dd></div></dl>
</article>`,
    )
    .join('\n');

  return `${pageHeading(t.heading)}
<section id="projects">
<h2>${e(t.projectsHeading)}</h2>
${list}
</section>
${staffRule()}
<section id="data-science">
<h2>${e(t.dataHeading)}</h2>
<ul class="plain">${items(t.data)}</ul>
</section>
${staffRule()}
<section id="plans">
<h2>${e(t.plansHeading)}</h2>
<ul class="plain">${items(t.plans)}</ul>
</section>`;
}

function contact(text, { site }) {
  const t = text.contact;
  // One labelled field with a place for its error message.
  const field = (name, label, control) =>
    `<p class="field"><label for="f-${name}">${e(label)}</label>${control}<span class="error" id="e-${name}" data-error-for="${name}" aria-live="polite"></span></p>`;

  // The form is hidden until the script switches it on, because without scripts it cannot work.
  // The address is kept in two parts so that the full address is not in the page.
  return `${pageHeading(t.heading)}
<section id="write">
<h2>${e(t.formHeading)}</h2>
<p>${e(t.formIntro)}</p>
<p data-no-script>${e(t.noScript)}</p>
<form data-contact hidden novalidate data-user="${e(site.emailUser)}" data-domain="${e(site.emailDomain)}" data-subject="${e(t.subject)}" data-messages="${e(JSON.stringify(t.errors))}">
${field('name', t.name, '<input id="f-name" name="name" type="text" autocomplete="name" maxlength="100" required aria-describedby="e-name">')}
${field('email', t.email, '<input id="f-email" name="email" type="email" autocomplete="email" maxlength="254" required aria-describedby="e-email">')}
${field('message', t.message, '<textarea id="f-message" name="message" rows="6" maxlength="2000" required aria-describedby="e-message"></textarea>')}
<p><button class="button" type="submit">${e(t.send)}</button></p>
</form>
</section>
${staffRule()}
<section id="links">
<h2>${e(t.linksHeading)}</h2>
<ul class="plain"><li><a href="${e(site.github)}" rel="noopener noreferrer">${e(t.github)}</a></li></ul>
</section>
${staffRule()}
<section id="privacy">
<h2>${e(t.privacyHeading)}</h2>
<ul class="plain">${items(t.privacy)}</ul>
</section>`;
}

// Page id (the file name) -> the function that writes its content.
export const pages = { index: home, education, achievements, projects, contact };

// The start page at "/": three language links. A first-time visitor chooses here; they work without scripts.
export function startPage(texts, site) {
  const fallback = texts[site.fallbackLanguage];
  const prompts = site.languages.map((code) => `<span lang="${e(code)}">${e(texts[code].start.choose)}</span>`).join(' · ');
  const links = site.languages
    .map((code) => `<li><a href="/${e(code)}/index.html" lang="${e(code)}" hreflang="${e(code)}" data-lang="${e(code)}"><span>${e(texts[code].site.langName)}</span></a></li>`)
    .join('');

  return `<h1>${e(fallback.index.name)}</h1>
<p class="meta">${prompts}</p>
<nav class="keys keys--start" aria-label="${e(fallback.site.languages)}"><ul>${links}</ul></nav>`;
}

// The error page: the same short message in every language.
export function notFound(texts, site) {
  const blocks = site.languages
    .map((code) => {
      const t = texts[code].notFound;
      return `<section lang="${e(code)}">
<h2>${e(t.heading)}</h2>
<p>${e(t.text)}</p>
<p><a href="/${e(code)}/index.html">${e(t.home)}</a></p>
</section>`;
    })
    .join(`\n${staffRule()}\n`);

  return `<h1 class="page">${e(texts[site.fallbackLanguage].notFound.code)}</h1>
${blocks}`;
}
