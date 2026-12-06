# Kanich Website

A personal website in Kazakh, Russian and English, built for TSIS #01 of the Software Engineering
course at KBTU. Its signature feature turns a competitive-programming rating history into a chart
and a piano melody.

The site is static: plain HTML, CSS and JavaScript with no runtime dependencies, hosted on InfinityFree.

## Status

Five pages in Kazakh, Russian and English, a start page that offers the three languages, an error page, a
contact form that opens the mail program, the rating history drawn as a score that can be played, and
Clair de Lune while browsing once the visitor switches sound on. The tag `v0.1-first-output` marks the
first version without sound. Not uploaded yet; this file is updated as each part lands.

## Requirements

- Node.js 20 or newer (development only; nothing runs on the server)

## Commands

| Command | What it does |
|---|---|
| `npm install` | Installs the development tools (Playwright, axe-core, Mermaid) |
| `npm test` | Runs the unit tests |
| `npm run test:e2e` | Builds the site and runs the browser tests (Playwright with the installed Edge and Chrome) |
| `npm run trace` | Writes `docs/traceability.md`: each acceptance criterion with its tests and results |
| `npm run build` | Builds the site from `content/` and `src/` into `dist/` |
| `npm run safety` | Scans the project for secrets, phone numbers, grades, addresses and unfinished text |
| `npm run diagrams` | Renders the Mermaid diagram sources in `docs/diagrams/` to PNG |
| `npm run docx` | Builds the Word files of the submission in `deliverables/` from `docs/` (needs [pandoc](https://pandoc.org)); keeps a Word file that already exists |
| `npm run serve -- <folder>` | Serves a folder (default `dist`) at `http://localhost:4173` for local preview |
| `npm run rating` | Saves the public Codeforces rating history to `content/rating.json` (needs internet, run by hand) |
| `npm run photo -- <file>` | Prepares my photo for the home page: a square of 480 px without hidden camera data. The photo is not in this repository; without it the home page has no picture |

## Where things are

| Path | Contents |
|---|---|
| `content/` | All visible text, one file per language, and the data: page list, rating history, melody |
| `src/templates/` | Functions that turn the content into HTML pages |
| `src/assets/` | The stylesheet and the browser scripts |
| `src/static/` | Files copied as they are to the site root (`.htaccess`) |
| `tools/` | Build script, safety scan, preview server, rating snapshot |
| `tests/unit/` | Unit tests, each named after the acceptance criterion it checks |
| `tests/e2e/` | Browser tests (Playwright), named the same way |
| `dist/` | The built site, ready to upload. Generated, not committed |
| `docs/` | Requirements, design, testing, security, AI workflow and launch records |
| `AGENTS.md` | Rules and conventions for AI coding agents working in this repository |
| `.agents/skills/` | Step-by-step procedures the agents follow (TDD, content, review, release) |

## Working with AI agents

`AGENTS.md` is the single instruction file for any agent (Codex, Claude Code, others). It sets the
scope, the test-first workflow, the definition of done, and the guardrails on privacy, secrets and
honesty. Checks that matter are enforced by tests, not by trusting the agent.

## Licence

The code is under the MIT licence (see `LICENSE`). The texts in `content/` and any photo of the owner
are all rights reserved.
