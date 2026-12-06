// Contact form logic. Both functions take values and return values, so they are tested without a page.

export const LIMITS = { name: 100, message: 2000 };

// Something, an @, something, a dot, something; no spaces. Enough to catch typing mistakes.
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Returns one error key per wrong field, or an empty object when everything is fine.
// The page turns each key into a sentence in its own language.
export function validateContact({ name = '', email = '', message = '' }) {
  const errors = {};

  if (name.trim() === '') errors.name = 'nameRequired';
  else if (name.trim().length > LIMITS.name) errors.name = 'nameTooLong';

  if (email.trim() === '') errors.email = 'emailRequired';
  else if (!EMAIL.test(email.trim())) errors.email = 'emailInvalid';

  if (message.trim() === '') errors.message = 'messageRequired';
  else if (message.length > LIMITS.message) errors.message = 'messageTooLong';

  return errors;
}

// Builds the link that opens the visitor's mail program with everything filled in.
// encodeURIComponent makes every special character harmless inside the link.
export function buildMailto(address, { name, email, message }, subject) {
  const oneLine = (text) => text.replace(/\s+/g, ' ').trim(); // no line breaks in name or address
  const fullSubject = `${subject}: ${oneLine(name)}`;
  const body = `${message.trim()}\n\n${oneLine(name)}\n${oneLine(email)}`;
  return `mailto:${address}?subject=${encodeURIComponent(fullSubject)}&body=${encodeURIComponent(body)}`;
}
