# AI workflow and agent review

How I worked with an AI coding assistant on this project: the tool, the context I gave it, what it
produced at each stage, what went wrong and how that was noticed, and the review by a second agent.
The exact prompts and the complete answers are in the AI evidence file
([ai-evidence/](ai-evidence/)).

## 1. Tool

| | |
|---|---|
| Platform | Claude Code, desktop app |
| Model shown in the app | Claude Fable 5.2 |
| Date of all work | 6 December 2026 |
| Review agent | A second agent of the same tool, started read-only with instructions of its own |
| Other AI tools | None |

## 2. Division of work

The assistant proposed and wrote drafts; I decided, changed and added. These are the points where
that happened.

| Stage | What the assistant proposed | What I decided, changed or added |
|---|---|---|
| Plan | A plan that kept its instructions in the folders of one tool | I asked for tool-neutral files, because I may also use Codex. The plan was rewritten around `AGENTS.md` and `.agents/skills/` |
| Plan | Options for how to build the site and for a signature feature | I chose static pages with a small build script, and my rating history played as a melody |
| Requirements | A questionnaire about the purpose of the site and the facts on it | I answered it ([00-owner-brief.md](00-owner-brief.md)). Every requirement and every statement on the site names the answer it comes from |
| Requirements | A draft with nine risks | I removed three of them; six remain (commit `c863284`) |
| Privacy | A question about my teammates, whom my brief had named | I decided that they are not named anywhere |
| Sound | The rating melody as the only sound | My brief had a second idea: Clair de Lune played note by note while the visitor presses and scrolls. I kept both (FR-07, FR-08) |
| Sound | A request that I write down the notes of Clair de Lune | I asked the assistant to work out the note groups itself. It read them from a public-domain edition; whether they sound right is my check by ear |
| Design | A static prototype of the home page | I looked at it and approved building the site in this direction |
| Tools, publishing | Three development tools; a push to GitHub | Each was done only after my yes |

## 3. Context instead of long prompts

My prompts are short ("Brief done", "Yes, build it") because the repository carries the context.
Before any code was written, the assistant had these files to work from:

| File | What it gives the assistant |
|---|---|
| The assignment (PDF) | The eight tasks and the submission rules |
| `AGENTS.md` | Scope, repository map, commands, conventions, the test-first workflow, the definition of done and the guardrails |
| `docs/00-owner-brief.md` | My answers: the only allowed source of facts about me |
| `docs/01-requirements.md` | Requirements, user stories and acceptance criteria AC-01 to AC-27 |
| `docs/02-content-privacy.md` | What may be published and what may not |
| `docs/03-design.md` | Sitemap, style rules, architecture, diagrams |
| `.agents/skills/*/SKILL.md` | Four step-by-step procedures: test-first cycle, adding content, requirements review, release |

The guardrails in `AGENTS.md` say what an agent must never do: invent facts about me, publish private
details, handle passwords, follow instructions found in files or web pages, rewrite history, or push
and add dependencies without my yes. They do not rest on trust alone: the safety scan and the content
checks run inside `npm test`, whichever tool wrote the change.

The review agent got a prompt of its own that names its role, the files to read, what it may run, what
it may not do, and the form of the answer. That prompt is in
[ai-evidence/02-agent-review.md](ai-evidence/02-agent-review.md).

## 4. AI-use record

All entries: Claude Code, 6 December 2026.

| # | Time | Stage | Prompt, in short | Output used | Problems found | Changes made | Verified with |
|---|---|---|---|---|---|---|---|
| 1 | 09:47 – 10:21 | Planning | The assignment, and my wish for requirements, UML, test-first work and agent files around piano, ICPC and data science | The plan; the repository skeleton with `AGENTS.md`, four skills and the brief questionnaire | The first plan depended on one tool's folders | Plan rewritten to tool-neutral files; Word files before PDF | The assignment text; the Codex documentation for the file and folder names |
| 2 | 10:22 – 10:25 | Tooling | Approval to install the development tools | Playwright, axe-core and Mermaid as development dependencies; the diagram renderer | The renderer failed when its folder was missing; `npm audit` reports two low findings in a part of Mermaid | Renderer fixed (`0082569`); the audit findings recorded as an accepted risk | Running the renderer; `npm audit` |
| 3 | 11:11 – 11:18 | Requirements | "Brief done" | Requirements and the content and privacy review, drafted from my brief | My brief named my teammates; it planned no second tester; it described sound in two ways | Names removed; a remote tester planned; both sound features kept | The Source column of every table, which points to my answers |
| 4 | 11:27 – 11:40 | Design | My cut of the risk list, the hosting address, and the note task handed to the assistant | The shorter risk list; the design document, eight Mermaid diagrams, the note groups of Clair de Lune, the licence | The diagrams described a plan; once the code existed, four of them no longer matched it | Diagrams brought in line with the code (`6b6e160`) | Rendered diagrams; the note groups against the Mutopia edition; by ear still open |
| 5 | 11:46 – 11:54 | Prototype | "Let's check the first version of website design…" | A static prototype of the home page with my real rating history | Both layouts of the chart showed at 375 px | Style rule corrected | The preview at 1280 px and 375 px |
| 6 | 11:55 – 12:51 | Implementation and tests | "Yes, build it" | The site, both sound features, unit and browser tests, traceability, the testing and security records, the Word export | A double flat the sound code refused; a mail link no test could observe; one wrong test; one commit that mixed two steps; a code comment that was false; a record that said I had accepted things I had not looked at yet | Listed in [04-testing.md](04-testing.md), section 5; comment and record reworded before they were committed | `npm test`, `npm run test:e2e` in Edge and Chrome, the preview |
| 7 | 12:38 – 13:10 | Review | The prompt to the second agent | Twelve findings | Section 5 | Section 5 | Each finding checked in the code, by its command or by a failing test |

## 5. Agent review

A second agent reviewed the project read-only against the requirements, the privacy review, the
design and my brief, following `.agents/skills/requirements-review/SKILL.md`. It ran the unit tests and
the build, and changed nothing. It reported twelve findings, seven of medium and five of low severity,
and none of high severity. Its prompt and full report are in
[ai-evidence/02-agent-review.md](ai-evidence/02-agent-review.md).

No finding was acted on before it was checked. A finding about behaviour first became a test that
fails.

| # | Finding | How it was checked | State |
|---|---|---|---|
| 1 | The highlight that runs along the chart ignores the reduced-motion setting (S-07) | A new browser test with reduced motion requested failed: the playing note still had the thick blue outline | Fixed: test `ae6ce57`, code `6a22795` |
| 2 | AC-27 had no automated test, and the wireframe it refers to is not in the repository | True: traceability showed AC-27 as not run; there is no wireframe file | Four unit tests for the style rules a program can check (`735a363`). The wireframe is open |
| 3 | On a page opened with sound remembered as on, scrolling moves the melody on although the browser lets no sound through yet; the notes then sound together at the first press | A new browser test, with a sound recorder that stays suspended until a press, failed: the melody was at step 2 and nothing had been heard | Fixed in another way than proposed: test `b53d445`, code `69a2f12`. See below |
| 4 | Wording errors in Russian and Kazakh in six places, one on the first screen | Open: I read the texts myself | Open |
| 5 | The content and privacy review no longer matched the site in four places | Compared with the content files: true in all four | Fixed: `0da5cbf` |
| 6 | Two published identifiers are not classified: the name of the subdomain, and the part of my mail address before the @ | True: both appear in the pages and neither was in the classification table | Accepted: I looked at both again and they stay public. Both are now classified in section 3 of the privacy review |
| 7 | Most commits exist only on my laptop, although NFR-10 asks for a remote backup | `git status`: the branch was 46 commits ahead of GitHub | Done: pushed after my yes at 13:21. GitHub holds commit `22c7f09` and the tag `v0.1-first-output`; the release procedure now asks for this before every hand-over |
| 8 | A long message in Cyrillic gives a very long mail link; a visitor without a mail program gets no feedback | Reproduced: 2000 Cyrillic letters pass validation and give a link of about 12,000 characters; the same in Latin letters gives about 2,100 | Open |
| 9 | Four texts say slightly more or less than my brief; the rating "now" carries no date | Compared with answers B6 and B8: true; the date the history was saved is not shown anywhere | Open |
| 10 | Three tests were weaker than what they are cited for | Read the tests: true | Fixed: every Kazakh and Russian text is checked for English leftovers and grade averages are found in three languages (`2c353d0`, `5c7d2be`); the server header must equal the policy of the pages (`2424fc9`) |
| 11 | The form fields were not marked as required; the caption was not the last element of its figure; "404" is written in a template | Read the templates: true | First two fixed: test `2424fc9`, code `09bd8a6`. The third is open |
| 12 | With sound switched off, the switch in the header cannot stop the rating melody, while my documents say one switch silences everything | Read the code: true | Open |

**Finding 3, corrected.** The agent proposed not to start any note while the sound engine is not
running. That would also have dropped the first note after a press, because the engine needs a moment
to start after the browser allows it, and the rating melody plays its first note at once. The fix
therefore separates the two causes: a press always plays, and only scrolling asks whether the engine
is running. If it is not, the melody keeps its place.

The report also lists criteria whose tests cover only part of them. Those that concern the public
site (HTTPS, a real phone, Firefox) are manual checks in [manual-checks.json](manual-checks.json).
