---
name: add-content
description: Procedure for adding or changing visible text or data on the site. Use whenever a string, label, page section, link or fact about the owner changes, so that Kazakh, Russian and English stay complete and no unverified claim is published.
---

# Add or change content

All visible text lives in `content/kk.json`, `content/ru.json` and `content/en.json`.
The three files have identical keys. Templates only reference keys.

## Steps

1. **Check the source of the fact.** Anything that describes the owner (education, results, dates,
   projects, plans) must come from `docs/00-owner-brief.md` or a direct instruction from the owner.
   If it is not there, ask. Never fill a gap with a plausible guess.
2. **Check the privacy class.** `docs/02-content-privacy.md` classifies each detail as public, private
   or omitted. Only public items may be added. If the item is not classified, ask the owner to classify it.
3. **Add the key to all three language files in one change.** Use the same key path and the same
   structure. Do not leave a value empty and do not copy the English text into `kk` or `ru`.
4. **Mark machine-drafted translations for review.** List new or changed `kk` and `ru` keys in the
   commit message so the owner knows exactly what to proofread.
5. **Run `npm test`.** The content tests check that keys match across languages, that nothing is
   empty or a placeholder, and that `kk` and `ru` values contain Cyrillic text.
6. **Update the content inventory** in `docs/02-content-privacy.md` if a new item, image or external
   link was added, with its source and owner.

## Rules

- Names of people other than the owner are not published without recorded permission.
- No phone numbers, addresses, grades, document numbers or birth dates.
- Images need a recorded source, owner and alternative text in three languages.
- External links are added only when the owner confirmed they are safe to publish; they open with
  `rel="noopener noreferrer"`.
- Use consistent terminology across pages: reuse an existing key before adding a near-duplicate.
- Kazakh uses its own letters (ә ғ қ ң ө ұ ү һ і). Never substitute look-alike Latin or Russian letters.
