# Requirements baseline and Agile plan

Project: **Kanich Website**, my personal website for TSIS #01 (Software Engineering, KBTU).
The answers in [00-owner-brief.md](00-owner-brief.md) are the source of this document; the "Source"
columns point to the brief answer (A1…, B1…) or to the assignment brief.

IDs are stable: `FR` functional requirement, `NFR` non-functional requirement, `US` user story,
`AC` acceptance criterion, `B` backlog item, `R` risk. From the baseline approved at checkpoint 1,
an ID is never reused or renumbered.

## 1. Audience and goals

| Visitor | What they need within 30 seconds | Source |
|---|---|---|
| Recruiter | Understand who I am and what I can do, see evidence, find a way to contact me | A1, A2, A3 |
| Course supervisor | Check education, subjects, achievements, activities and plans in three languages, on phone and laptop | A1, assignment |
| Me, the owner | Have one address to share, and be able to change a text without touching the layout | A1 |

The site must make two things clear: **my abilities** and that there is **a living person with real
interests** behind them, not only a list of results (A3).

## 2. Scope

**In scope**

- Five pages in Kazakh, Russian and English: Home, Education, Achievements, Projects and plans, Contact.
- A language selector on every page.
- My Codeforces rating history as a chart that can be played as a melody.
- An optional mode in which browsing the site plays Clair de Lune note by note.
- A contact form, professional links and a privacy statement.
- An error page for unknown addresses.

**Exclusions**

| Excluded | Reason | Source |
|---|---|---|
| Login and accounts | A simple personal site needs no role-based access; the content is edited without an admin panel, and a login would only add an extra step for guests | A11 |
| Visitor logging and analytics | It would show roughly who opened the site, but I prefer to collect nothing | A11, A5 |
| Server code and database | Nothing on the site needs to be stored or computed on the server | A11 |
| Blog and comments | Not needed to present who I am; comments would need moderation and storage | A11 |
| Paid hosting or domain | Forbidden by the assignment | assignment |

**Constraints**

- Hosting on InfinityFree with a free subdomain, served over HTTPS. Nothing is purchased.
- Kazakh, Russian and English are all complete. On a first visit the start page offers the three
  languages and waits; only a language chosen before opens by itself. My brief (A4) still assumed
  that the browser language decides. I removed that on 6 December 2026, after the first upload: the
  start page showed its three links for a moment and then chose English for me before I had
  pressed anything.
- Only truthful information that I am comfortable publishing. No phone number, home address, grades,
  documents or private identifiers. Other people are not named without their permission.
- Individual work, finished and submitted by 6 December 2026, 23:59.

## 3. Risks

| ID | Risk | Likelihood | Impact | Response |
|---|---|---|---|---|
| R-01 | Kazakh or Russian text is wrong or reads like machine translation | Medium | Medium | I review every Kazakh and Russian line myself before release |
| R-02 | The site ends up with thin content | Medium | High | Every section is written from concrete facts in the owner brief |
| R-03 | The design looks generic and machine-made | Medium | Medium | My own wireframe and a short list of style rules, checked before launch |
| R-04 | Generated text exaggerates or invents achievements | Medium | High | Every statement must trace to the owner brief; I read all text before release |
| R-05 | Sound annoys visitors or is blocked by the browser | Medium | Low | Sound is off until the visitor switches it on and can be stopped at once |
| R-06 | The hosting provider's browser check blocks automated tools | High | Low | Deployed checks run in a real browser; recorded as a hosting limitation |

R-02 and R-03 are outcomes I would call a failure even if every page exists. The third one I named,
an unsuccessful deployment, is handled by uploading a first version in iteration 1 instead of at the end (A10).

## 4. Functional requirements

| ID | Requirement | Source |
|---|---|---|
| FR-01 | The home page shows my name, a short introduction and a clearly visible language selector. | A2, A3, assignment |
| FR-02 | Every page exists in Kazakh, Russian and English with complete content, navigation labels, buttons, validation messages and page metadata. | assignment |
| FR-03 | From any page the visitor can switch to the same page in another language. The choice is remembered. Without a saved choice the start page offers the three languages and chooses none for the visitor. | assignment; my change after the first upload |
| FR-04 | The Education page presents KBTU (school, major, year, expected graduation), my previous schools, and completed subjects with one line on what I took from each. | B2, B3, B8 |
| FR-05 | The Achievements page presents my ICPC and olympiad results, my work as a problem author, piano, and extracurricular activities. | B4, B6, B9 |
| FR-06 | The Achievements page shows my Codeforces rating history as a chart, with the same information available as text. | B5 |
| FR-07 | The visitor can play the rating history as a melody and stop it at any moment; the point being played is highlighted. | B5, B6 |
| FR-08 | After the visitor switches sound on, pressing buttons and scrolling past set points plays the next notes of Clair de Lune. Sound never starts by itself and can be switched off at any moment. | A9 |
| FR-09 | The Projects and plans page describes my projects accurately and states my plans for the next years. | B7, B10, B11 |
| FR-10 | The Contact page offers a form that prepares an email to my published address, a link to my GitHub profile, and a short privacy statement. | A6 |
| FR-11 | Every page has the same main navigation, marks the current page, and works on a phone and by keyboard. | A7, assignment |
| FR-12 | An unknown address shows a helpful page in three languages with links back to the home page. | assignment |

## 5. Non-functional requirements

| ID | Quality | Requirement | Source |
|---|---|---|---|
| NFR-01 | Responsiveness | Every page is usable from 360 px to 1920 px width with no horizontal scrolling. Phone and laptop matter equally. | A7 |
| NFR-02 | Usability | A first-time visitor can say who I am and find how to contact me within 30 seconds. Every main page is one click away from any other. | A2 |
| NFR-03 | Accessibility | Pages meet WCAG 2.1 AA in automated checks, work by keyboard alone with visible focus, give text alternatives for images and the chart, and respect reduced-motion settings. | assignment |
| NFR-04 | Privacy | Only details classified as public are published. No cookies, no analytics, no requests to other domains, no personal data stored. | A5, A11 |
| NFR-05 | Security | The site is served over HTTPS only, declares a Content-Security-Policy without inline scripts, escapes all text it renders, validates and limits form input, and the repository holds no secrets. | assignment |
| NFR-06 | Performance | Each page transfers at most 1 MiB in total, and the first screen is readable within 3 seconds on a simulated mobile connection (never more than 5). | A8 |
| NFR-07 | Maintainability | All visible text lives in one content file per language, separate from templates. Logic is covered by unit tests. The deployed site has no third-party runtime code. | A1 |
| NFR-08 | Compatibility | The site works in current Chrome, Edge and Firefox on desktop and in a mobile browser on a real phone. | assignment |
| NFR-09 | Design identity | The look follows my own wireframe and a short list of style rules; no stock illustrations, template hero sections or decorative emoji. | A10 |
| NFR-10 | Dependability | All content and navigation stay usable with JavaScript switched off; a failure of sound or of the chart script never breaks a page; the source is backed up in a remote repository. | assignment |

## 6. User stories and acceptance criteria

### US-01 — First impression
As a **recruiter**, I want to understand who Kanat is from the home page, so that I can decide whether to read further.

- **AC-01** Given I open the home page in any language, when it has loaded, then the name, the introduction and the language selector are visible without scrolling at 375×667 and at 1280×720.
- **AC-02** Given I am on any page, when I look at the navigation, then every other main page, including Contact, is one click away.

### US-02 — My language
As a **visitor who reads Kazakh, Russian or English**, I want the whole site in my language, so that I do not have to guess.

- **AC-03** Given I am on any page, when I choose another language, then the same page opens in that language.
- **AC-04** Given I chose a language before, when I open the site address again, then the site opens in that language.
- **AC-05** Given I have no saved choice, when I open the site address, then the start page offers Kazakh, Russian and English and waits: no language is chosen for me, whatever language my browser is set to, and the language I press opens.
- **AC-06** Given any page, when I inspect it, then the declared page language, the title and the description match the page language, the encoding is UTF-8, and no text is missing, empty or left in another language.

### US-03 — Checking the content
As the **course supervisor**, I want to find education, subjects, achievements, activities and plans, so that I can assess the required content.

- **AC-07** Given the Education page, when I read it, then I find KBTU with school, major, year and expected graduation, both previous schools, and at least five completed subjects with a description each.
- **AC-08** Given the Achievements page, when I read it, then every result from the owner brief appears with its year, piano and extracurricular activities are described, and no person other than the owner is named.
- **AC-09** Given the Projects and plans page, when I read it, then each project says what it does and what I did in it, and my plans are stated.

### US-04 — On a phone, or without a mouse
As a **visitor on a phone or using only a keyboard**, I want to move around comfortably, so that the device does not get in my way.

- **AC-10** Given a screen 375 px wide, when I open any page, then nothing requires horizontal scrolling.
- **AC-11** Given a screen 375 px wide, when I use the navigation, then I can reach every main page and each target is at least 44 px high.
- **AC-12** Given only a keyboard, when I tab through any page, then every link, button and field is reached in a sensible order, focus is always visible, and a skip link jumps to the main content.

### US-05 — Getting in touch
As a **recruiter**, I want to send a message, so that I can reach Kanat without my details being stored somewhere.

- **AC-13** Given the contact form, when I submit it with an empty name, an empty message or a malformed email address, then a specific message in the page language appears at that field and nothing is sent.
- **AC-14** Given valid input, when I submit the form, then my mail program opens with recipient, subject and message filled in, and the site has stored nothing.
- **AC-15** Given the Contact page, when I read it, then a link to the GitHub profile is present and a privacy statement says what the site does and does not collect.

### US-06 — Rating history
As a **visitor curious about competitive programming**, I want to see and hear Kanat's rating history, so that the progress is memorable.

- **AC-16** Given the Achievements page, when I look at the rating section, then a chart shows the rating over time with the lowest, highest and current value, and the same data is available as text.
- **AC-17** Given the chart, when I press Play, then the ratings sound as notes in time order, a higher rating never sounds lower than a lower rating, the current point is highlighted, and Stop silences it immediately.

### US-07 — Music while browsing
As a **visitor who enjoys piano**, I want the site to play Clair de Lune as I explore, so that the visit feels personal — but only if I ask for it.

- **AC-18** Given I have not switched sound on, when I load pages, click or scroll, then no sound is produced.
- **AC-19** Given I switched sound on, when I press a button or scroll past a set point, then the next notes of the melody play in order; switching sound off silences the site immediately, and my choice is remembered on the next page.

### US-08 — Keeping it up to date
As the **owner**, I want to change a text in one place, so that updating the site does not risk breaking it.

- **AC-20** Given I change a text in a content file, when I build the site, then the page shows the new text and no template was edited; and if a text exists in one language but not in another, the checks fail.

### US-09 — A safe visit
As a **visitor**, I want the site to be safe and private, so that opening it costs me nothing.

- **AC-21** Given the public site, when I open it with `http://`, then I arrive on `https://` with a valid certificate, and the pages load nothing from other domains.
- **AC-22** Given any page, when I inspect it, then a Content-Security-Policy is declared, no inline script exists, and text containing HTML characters is shown as text.
- **AC-23** Given the repository and the built site, when they are scanned, then no secret, phone number, home address, grade or placeholder text is found.

### US-10 — Wrong address
As a **visitor who followed a broken link**, I want a helpful page, so that I am not stuck.

- **AC-24** Given an address that does not exist, when I open it, then a page explains this in three languages and links to the home page in each.

### US-11 — Fast and robust
As a **visitor on mobile internet**, I want the site to appear quickly and keep working, so that I do not leave before it loads.

- **AC-25** Given any page, when it is measured, then its total transfer size is at most 1 MiB and the first content appears within 3 seconds on a simulated mobile connection.
- **AC-26** Given JavaScript is switched off, when I open any page, then all text and the navigation, including the language links, still work.

### US-12 — Recognisably mine
As the **owner**, I want the site to look like my own work, so that it does not read as a generated template.

- **AC-27** Given the finished site, when I compare it with my wireframe and style rules, then every rule holds on every page.

### Requirement coverage

| Requirement | Covered by |
|---|---|
| FR-01 | AC-01 |
| FR-02 | AC-06, AC-13 |
| FR-03 | AC-03, AC-04, AC-05 |
| FR-04 | AC-07 |
| FR-05 | AC-08 |
| FR-06 | AC-16 |
| FR-07 | AC-17 |
| FR-08 | AC-18, AC-19 |
| FR-09 | AC-09 |
| FR-10 | AC-13, AC-14, AC-15 |
| FR-11 | AC-02, AC-11, AC-12 |
| FR-12 | AC-24 |
| NFR-01 | AC-01, AC-10, AC-11 |
| NFR-02 | AC-01, AC-02 |
| NFR-03 | AC-12, AC-16, AC-18 |
| NFR-04 | AC-08, AC-14, AC-15, AC-21, AC-23 |
| NFR-05 | AC-13, AC-21, AC-22, AC-23 |
| NFR-06 | AC-25 |
| NFR-07 | AC-20 |
| NFR-08 | AC-10, AC-12 (run in each browser) |
| NFR-09 | AC-27 |
| NFR-10 | AC-26 |

## 7. Backlog

Priority: **M**ust, **S**hould, **C**ould. Order within a priority is the order of work.

| ID | Item | Stories | Priority | Iteration |
|---|---|---|---|---|
| B-01 | Build script and content files for three languages | US-08 | M | 1 |
| B-02 | Home, Education, Achievements, Projects and plans pages | US-01, US-03 | M | 1 |
| B-03 | Language selector, saved choice, start page | US-02 | M | 1 |
| B-04 | Responsive layout, navigation, keyboard access | US-04 | M | 1 |
| B-05 | Contact page: form, links, privacy statement | US-05 | M | 1 |
| B-06 | Error page, HTTPS redirect, security headers, safety scan | US-09, US-10 | M | 1 |
| B-07 | First upload to InfinityFree | US-09 | M | 1 |
| B-08 | Rating chart with text alternative | US-06 | S | 2 |
| B-09 | Rating playback | US-06 | S | 2 |
| B-10 | Clair de Lune while browsing | US-07 | S | 2 |
| B-11 | Accessibility and performance pass, browser tests | US-04, US-11 | M | 2 |
| B-12 | Fixes from the second-person test and the agent review | all | M | 2 |
| B-13 | Design check against wireframe and style rules | US-12 | S | 2 |
| B-14 | Photo of me on the home page | US-01 | C | 2 |

Not planned: login, analytics, blog, comments, server code (see Exclusions).

## 8. Iterations

| Iteration | Planned window (6 Dec 2026) | Goal | Items |
|---|---|---|---|
| 1 | 13:00 – 15:30 | A complete three-language site is live on InfinityFree | B-01 … B-07 |
| 2 | 15:30 – 19:00 | Signature features work, quality is verified, defects are fixed | B-08 … B-14 |

Each iteration ends with a review: what was finished, what moved, what changed in this document.

## 9. Checkpoint log

I did not attend the teacher supervision checkpoints. I ran each of the five checkpoints as a
self-review on 6 December 2026 and record here what changed after each one. An entry is written when
the checkpoint happens.

| Checkpoint | Time | What I reviewed | What changed afterwards |
|---|---|---|---|
| 1 — Requirements | 11:25 | Scope, exclusions, public and private content, stories, criteria, backlog | I reduced the risk list from nine to six: the one-day schedule, deployment and single-tester risks were removed and the rest renumbered R-01 to R-06. Requirements, stories, criteria and backlog stayed as they were and form the baseline. |
| 2 — Design | 11:54 | The first version of the design: a static prototype of the home page with my real rating history, at 1280 px and at 375 px | I approved building the site in this direction. At 375 px both layouts of the chart were visible at once; the style rule was corrected. Once the code existed, four diagrams no longer matched it and were redrawn (`6b6e160`). |
| 3 — Implementation | 13:10 – 13:27 | The report of the second agent on the built site: twelve findings, none of high severity | Findings 1, 3, 5 and 10 and two of the three points of finding 11 were fixed before the first upload, those in code test-first. I had the 46 local commits pushed to GitHub, and I classified the name of the subdomain and the first part of my mail address as public. |
| 4 — Testing on the public address | 19:48 – 20:08 | The first check of the public address, and the findings that were still open | Only the English pages were on the server, and a test run three at a time made the host refuse my computer for an hour. Public runs now go one at a time, and the whole site goes up again. I accepted the recommendations on findings 4, 8, 9, 11 and 12: five wordings in Russian and Kazakh, the saved date in the caption of the chart, "404" moved into the texts, two suggestions rejected. B-14, the photo: the home page got a place for it, and I put the file there myself; it is not in the repository. I changed the fallback language from English to Kazakh (FR-03, AC-05). The planned windows of section 8 did not hold: the site was built by 12:51, but the first public check was at 19:48. |
| 5 — Launch and submission | 22:12 – 23:30 | The start page and the name of the project; the public address; the submission against the list of the assignment | The start page now waits for the visitor's choice instead of choosing by browser language (AC-05, D-07). The project was renamed from Rating Sonata to Kanich Website. Wireframes were drawn and the reflection written. The release is tagged `v1.0.0`. At 23:12 the public address still served the build from before these two changes; I uploaded the final build, and at 23:20 the server had it in all three languages ([07-launch.md](07-launch.md)). Late in the evening one other person tested the site and I did the nine manual checks. Not done: a complete test run against the public address. |
