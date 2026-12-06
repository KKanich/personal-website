// Shared helpers for every template.

// Turns any value into text that is safe to place inside HTML.
// The ampersand is replaced first, so the other replacements are not escaped again.
export function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

// Replaces {name} markers in a text with values: fill('{count} contests', { count: 44 }).
// A marker with no value stays as it is.
export function fill(text, values) {
  return text.replace(/\{(\w+)\}/g, (marker, key) => (key in values ? String(values[key]) : marker));
}
