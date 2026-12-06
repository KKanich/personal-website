// Language choice. pickLanguage does not touch the page, so it is tested without a browser.

export const LANGUAGES = ['kk', 'ru', 'en'];

// Decides which language the start page opens by itself: only one the visitor chose before.
// Without a saved choice the answer is null, and the start page waits for the visitor to choose.
export function pickLanguage(saved) {
  return LANGUAGES.includes(saved) ? saved : null;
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
