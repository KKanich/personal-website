# First usable output

Record for Task 4 of the assignment: the exact prompts that started the implementation and what came
out of them. Date: 6 December 2026. Tool: Claude Code (desktop app), model shown in the app as
Claude Fable 5.2.

## What the assistant already had

Before these prompts the repository already held the context, so the prompts themselves could be
short:

| File | What it gave the assistant |
|---|---|
| `AGENTS.md` | Scope, conventions, test-first workflow, definition of done, guardrails |
| `docs/00-owner-brief.md` | The facts about me. Nothing outside it may be claimed |
| `docs/01-requirements.md` | Requirements, user stories and acceptance criteria AC-01 to AC-27 |
| `docs/02-content-privacy.md` | What may be published and what may not |
| `docs/03-design.md` | Sitemap, layout constraints, style rules, architecture, diagrams |
| `.agents/skills/tdd-cycle/SKILL.md` | The red-green procedure |

## Prompt 1

> Let's check the first version of website design, if applicable. Then I will say if it satisfies

**Output.** One static page, `docs/prototype/index.html` with `prototype.css`, showing the home page
with my real rating history as notes on a staff, at laptop and phone width. Commit `9018c7d`.
Screenshots: `docs/screenshots/prototype-*.png`.

**What I did with it.** I looked at the laptop and phone views and answered with prompt 2.

## Prompt 2

> Yes, build it

**Output.** The first version of the real site, tag `v0.1-first-output`:

- 15 pages (5 pages × 3 languages), a start page and an error page, built by `npm run build`;
- language selector that remembers the choice; contact form that opens the mail program;
- the rating history as an SVG score with a text alternative and a data table;
- a safety scan that runs inside `npm test`;
- 62 unit tests, all passing at the tag.

Screenshots: `docs/screenshots/v0.1-*.png`.

| Commit | What it holds |
|---|---|
| `28e3594`, `ae9be17` | Script that saves the Codeforces history, and the saved history |
| `2c69ef9` → `cde7aec` | Test, then code: HTML escaping and text markers (AC-22, AC-16) |
| `a632086` → `e58f9a8` | Test, then code: language choice (AC-03, AC-04, AC-05) |
| `9ff0b73` → `9f39c51` | Test, then code: form validation and mail link (AC-13, AC-14) |
| `463aabe` → `70c98c8` | Test, then code: texts in three languages (AC-06, AC-20) |
| `105f4bf` → `37772fa` | Test, then code: rating chart (AC-16) |
| `5172458` → `d3dc9d7` | Test, then code: the build and the pages |
| `ef856ba` → `adc7628` | Test, then code: safety scan (AC-23) |

**How the test-first order was kept.** The assistant wrote each test file and its code, then landed
them one pair at a time: copy the test, run `npm test` and see it fail because the module does not
exist, commit the test, copy the code, run `npm test` until all tests pass, commit the code. The
commits are therefore seconds apart; their order, not the time between them, is the evidence. The
build cycle covers several acceptance criteria at once, because one build produces all pages. That is
a deviation from the "one criterion per cycle" rule in the skill.

## What the first output did not have

- No sound: the rating melody and the notes while browsing belong to iteration 2.
- The Kazakh and Russian texts were drafts made from my brief and not yet reviewed by me.
- Nothing was uploaded yet.
- Browser tests (Playwright) did not exist yet; the pages were checked in the preview at 1280 px and 375 px.
