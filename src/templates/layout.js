// The frame around every page: head, header, navigation, footer.

import { escapeHtml as e } from './html.js';

// Scripts, styles and images may come only from the site itself. Nothing inline is allowed.
export const CSP =
  "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'none'";

function head({ lang, title, description, alternates = '', start = false }) {
  return `<!doctype html>
<html lang="${e(lang)}"${start ? ' data-start' : ''}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="${e(CSP)}">
<meta name="referrer" content="no-referrer">
<title>${e(title)}</title>
<meta name="description" content="${e(description)}">
${alternates}<link rel="stylesheet" href="/assets/css/site.css">
<script type="module" src="/assets/js/main.js"></script>
</head>`;
}

// Links to the same page in every language. They are ordinary links, so they work without scripts.
export function languageLinks(lang, pageId, texts, site) {
  return site.languages
    .map((code) => {
      const current = code === lang ? ' aria-current="true"' : '';
      return `<li><a href="/${e(code)}/${e(pageId)}.html" lang="${e(code)}" hreflang="${e(code)}" data-lang="${e(code)}"${current}>${e(texts[code].site.langName)}</a></li>`;
    })
    .join('');
}

// The five-line staff used between sections.
export function staffRule() {
  const lines = [0.5, 4.25, 8, 11.75, 15.5].map((y) => `<line x1="0" x2="100" y1="${y}" y2="${y}"/>`).join('');
  return `<svg class="staff" viewBox="0 0 100 16" preserveAspectRatio="none" aria-hidden="true" focusable="false">${lines}</svg>`;
}

// A full page in one language.
export function renderPage({ lang, pageId, texts, site, body }) {
  const text = texts[lang];
  const address = (code) => `${e(site.baseUrl)}/${e(code)}/${e(pageId)}.html`;
  const alternates =
    site.languages.map((code) => `<link rel="alternate" hreflang="${e(code)}" href="${address(code)}">\n`).join('') +
    `<link rel="alternate" hreflang="x-default" href="${address(site.fallbackLanguage)}">\n`;

  const keys = site.pages
    .map((id) => {
      const current = id === pageId ? ' aria-current="page"' : '';
      return `<li><a href="/${e(lang)}/${e(id)}.html"${current}><span>${e(text.nav[id])}</span></a></li>`;
    })
    .join('');

  return `${head({ lang, title: text[pageId].title, description: text[pageId].description, alternates })}
<body>
<a class="skip" href="#main">${e(text.site.skip)}</a>
<header class="top wrap">
<a class="brand" href="/${e(lang)}/index.html">${e(text.site.name)}</a>
<button type="button" class="sound" data-sound data-off="${e(text.site.soundOff)}" hidden>${e(text.site.soundOn)}</button>
<nav class="langs" aria-label="${e(text.site.languages)}"><ul>${languageLinks(lang, pageId, texts, site)}</ul></nav>
</header>
<nav class="keys wrap" aria-label="${e(text.site.mainNav)}"><ul>${keys}</ul></nav>
<main id="main" class="wrap">
${body}
</main>
<footer class="foot wrap">
<span>${e(text.site.footer)}</span>
<span><a href="${e(site.github)}" rel="noopener noreferrer">${e(site.github.replace('https://', ''))}</a> · <a href="/${e(lang)}/contact.html#privacy">${e(text.site.privacyLink)}</a></span>
</footer>
</body>
</html>
`;
}

// A page without header and navigation: the start page and the error page.
export function renderBare({ lang, title, description, body, start = false }) {
  return `${head({ lang, title, description, start })}
<body>
<main id="main" class="wrap bare">
${body}
</main>
</body>
</html>
`;
}
