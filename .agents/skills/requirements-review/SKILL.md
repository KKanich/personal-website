---
name: requirements-review
description: Read-only review of the project against its requirements, security, accessibility and maintainability. Use when asked to review the code or before a release. Produces a findings table for the owner to verify; it does not change files.
---

# Requirements review

This is a **read-only** task. Do not edit, create or delete files, and do not run commands that change
anything. The output is a findings table. The owner verifies each important finding and decides what
to accept, correct or reject.

## Inputs to read first

1. `docs/01-requirements.md` — every `FR`, `NFR`, `US` and `AC`.
2. `AGENTS.md` — conventions and guardrails.
3. `docs/03-design.md` and `docs/05-security.md` — intended architecture and threat model.
4. Then the code: `tools/`, `src/`, `content/`, `tests/`.

## What to check

**Requirements**
- Each acceptance criterion has at least one test whose name starts with its ID.
- Each functional requirement is actually implemented, in all three languages.
- Nothing is implemented that no requirement asks for.

**Security and privacy**
- Every value written into HTML is escaped. No `innerHTML` with data that a visitor can influence.
- No inline script or style; the Content-Security-Policy matches what the pages really load.
- No request to another domain at runtime. External links carry `rel="noopener noreferrer"`.
- No secrets, credentials, phone numbers, addresses, grades or other people's personal data anywhere
  in the repository, including comments, tests and docs.
- Form input is validated and length-limited, and encoded before it enters a URL.

**Accessibility**
- One `<h1>` per page, headings in order, landmarks present, `lang` correct on every page.
- All controls reachable and operable by keyboard, with visible focus.
- Images and the chart have text alternatives; sound never starts without a user action.
- Colour contrast and reduced-motion handling.

**Maintainability**
- Dead code, duplicated logic, unused files or dependencies, misleading names or comments.
- Text hard-coded in templates or scripts instead of `content/*.json`.
- Functions that are hard to test because they mix logic with file or DOM access.

## Output format

One table, most severe first. Report only what you can point to.

| # | Severity | Area | Location | Finding | Evidence | Suggested change |
|---|---|---|---|---|---|---|
| 1 | high / medium / low | requirements / security / accessibility / maintainability | `path:line` | what is wrong | what you saw that shows it | the smallest fix |

Then a short list: requirements with no test, and tests with no requirement.

## Rules

- Evidence is mandatory. A finding without a file and line, or a way to reproduce it, is not reported.
- Say "not checked" for anything you could not verify. Do not guess.
- Do not soften or inflate severity to make the list look balanced.
- Suggestions that add a dependency, a backend, or tracking conflict with `AGENTS.md`; flag the
  conflict instead of recommending them.
