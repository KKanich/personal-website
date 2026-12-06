// Language choice. pickLanguage does not touch the page, so it is tested without a browser.

export const LANGUAGES = ['kk', 'ru', 'en'];
export const FALLBACK = 'en';

// Decides which language to open: a saved choice first, then the first browser language
// the site has, then English.
export function pickLanguage(saved, browserLanguages) {
  if (LANGUAGES.includes(saved)) return saved;
  for (const tag of browserLanguages ?? []) {
    const code = String(tag).toLowerCase().split('-')[0]; // "ru-RU" becomes "ru"
    if (LANGUAGES.includes(code)) return code;
  }
  return FALLBACK;
}

// The browser can block storage (private mode). The site then simply does not remember.
export function savedLanguage() {
  try {
    return localStorage.getItem('lang');
  } catch {
    return null;
  }
}

export function rememberLanguage(lang) {
  try {
    localStorage.setItem('lang', lang);
  } catch {
    // nothing to do: the language links keep working
  }
}
