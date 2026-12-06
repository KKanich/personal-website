# Content, privacy and ethical review

This document lists everything the site will publish, where each item comes from, how each personal
detail is classified, and the privacy and ethical risks I considered. Facts come from
[00-owner-brief.md](00-owner-brief.md); the "Source" column names the answer (B1, B2, …).

## 1. Content inventory

Status per language: `–` not written, `draft` written and awaiting my review, `ok` reviewed by me.

| ID | Content item | Page | Source | kk | ru | en |
|---|---|---|---|---|---|---|
| C-01 | Name and short introduction | Home | B1, B2, A3 | draft | draft | draft |
| C-02 | Navigation labels, buttons, language names | all | own wording | draft | draft | draft |
| C-03 | KBTU: school, major, year, expected graduation | Education | B2 | draft | draft | draft |
| C-04 | Previous schools | Education | B3 | draft | draft | draft |
| C-05 | Completed subjects with one line each | Education | B8 | draft | draft | draft |
| C-06 | ICPC results, seasons 2025–2026 and 2026–2027 | Achievements | B4 | draft | draft | draft |
| C-07 | Olympiad diploma, 2023–2024 | Achievements | B4 | draft | draft | draft |
| C-08 | WECODE 2026 result | Achievements | B4 | draft | draft | draft |
| C-09 | Problem author and tester, KBTU Open 2026 | Achievements | B4 | draft | draft | draft |
| C-10 | Rating section: headings, summary, controls | Achievements | B5 | draft | draft | draft |
| C-11 | Piano | Achievements | B6 | draft | draft | draft |
| C-12 | Extracurricular activities | Achievements | B9 | draft | draft | draft |
| C-13 | Data science: certificate and courses | Projects and plans | B7 | draft | draft | draft |
| C-14 | Project: hourly air-quality (AQI) prediction | Projects and plans | B7 | draft | draft | draft |
| C-15 | Project: LeetCode problem-set database | Projects and plans | B8 | draft | draft | draft |
| C-16 | Plans for the next years | Projects and plans | B11 | draft | draft | draft |
| C-17 | Contact form labels and validation messages | Contact | own wording | draft | draft | draft |
| C-18 | Privacy statement | Contact | section 6 below | draft | draft | draft |
| C-19 | Error page text | Error page | own wording | draft | draft | draft |
| C-20 | Page titles and descriptions | all | own wording | draft | draft | draft |

## 2. Items that are not my own text

| Item | Used for | Source | Owner and licence |
|---|---|---|---|
| Rating history of the Codeforces account `Kanich` | Chart and rating melody | Codeforces public API, saved once as a dated snapshot in the repository | Public data about my own account |
| *Clair de lune* by Claude Debussy, bars 1–8 | Notes played while browsing | Note groups read from the Mutopia Project edition `Mutopia-2010/12/21-1778` (typeset by Keith OHara from the E. Fromont 1905 print), stored in `content/melody.json` | The composition is in the public domain (published 1905, composer died 1918) and the typesetter placed this edition in the public domain. No recording is used; the browser synthesises the sound. I check the result by ear before release |
| Photo of me | Home page | A file I put in place myself: `src/assets/img/kanat.jpg` on my laptop, `/assets/img/kanat.jpg` on the server. It is not in the repository, and without the file the page shows no picture | Mine. I record here who took it when the photo is in place |
| Icons | — | None planned. Any icon will be drawn by me as inline SVG | — |
| Fonts | All pages | Fonts already on the visitor's device | Nothing is distributed |
| Google Advanced Data Analytics certificate | Mentioned by name | B7 | Named only; no scan and no certificate number is published |
| Link to `github.com/KKanich` | Contact, Projects | B12 | My own profile |
| Playwright, axe-core, Mermaid | Testing and diagrams during development | npm | Apache-2.0, MPL-2.0, MIT. Not part of the deployed site |
| Reference sites named in the assignment | Studying structure and tone | mihaileric.com, lexfridman.com, karpathy.ai | Nothing is copied: no code, text or images |

## 3. Classification of personal details

| Detail | Class | Note |
|---|---|---|
| First name (Қанат / Канат / Kanat) | Public | As given in B1 |
| Surname | Omitted | The site shows my first name only |
| University, school, major, year, expected graduation | Public | B2 |
| Previous schools and city | Public | B3 |
| Contest results, team names, diplomas | Public | B4. Team names are already in public standings |
| Prize amount at WECODE 2026 | Public | B4 |
| Names of teammates | Omitted | No permission was obtained, so they are not named anywhere |
| Codeforces handle | Public | B5 |
| Piano, favourite pieces | Public | B6 |
| Courses, certificate name, project descriptions | Public | B7, B8 |
| Plans | Public | B11 |
| University email address | Public | Chosen as the contact address in A6. A study address, not a personal one |
| The part of that address before the @ | Public | It reaches the visitor's mail program and is carried in the Contact page. Looked at again after the agent review (finding 6) and kept |
| Name of the subdomain in the site address, `24b032134` | Public | The address the site is hosted under. Looked at again after the agent review (finding 6) and kept |
| GitHub profile | Public | B12 |
| Photo | Public on the home page, once I upload it | I decided on 6 December 2026 to show one. I upload the file myself; it is not in the repository and was not given to the AI assistant |
| Personal email, phone number, messenger accounts | Private | Not published |
| Home address, date of birth, document numbers | Omitted | Never published |
| Grades and GPA | Omitted | Subjects are listed without grades |
| Certificate numbers and scans | Omitted | |
| Data about visitors | Not collected | No forms are stored, no cookies of my own, no analytics |

## 4. Other people

- **Teammates** are not named. The site gives only the team name.
- **The second tester** is referred to without a name unless they agree to be named.
- No photographs or details of anyone else appear on the site or in the repository.

## 5. Privacy and ethical risk assessment

| Topic | How it applies to this site | What I do about it |
|---|---|---|
| Oversharing | First name, university, school numbers and contest results together identify me. That is the purpose of a personal site, but nothing beyond it is needed. | Publish only what section 3 marks public. No surname, birth date, phone, address or grades. Teammates are not named. One photo of me, on the home page only, without the hidden data a camera adds (place, time, device). |
| Copyright | Music, images, fonts or code taken from elsewhere may belong to someone. | The melody is a public-domain composition that the browser synthesises, so no recording is involved. No stock images and no web fonts. Rating data describes my own account. Development tools are open-source and are not shipped with the site. |
| False claims | Drafted text tends to upgrade facts ("expert", "award-winning"). My 2026–2027 season has no result yet. | Every statement must trace to the owner brief. Numbers are copied exactly. Results that do not exist yet are worded as plans. I read all text before release. |
| Bias in generated text | A translation can shift tone between languages, assume grammatical gender, or make one language richer than another. | The same keys and facts exist in all three languages, enforced by automated checks. I review the Kazakh and Russian wording myself and keep the tone factual. |
| Account security | The hosting, GitHub and email accounts could be taken over; credentials could leak through the repository, an AI chat or the submission. | I type credentials myself; they are never given to an AI assistant and never stored in the repository, which a scan checks. The submission contains no passwords. |

## 6. Contact method and privacy statement

Visitors reach me in two ways:

1. **The contact form.** It checks the input in the browser and then opens the visitor's own mail
   program with a prepared message to my university address. The site itself sends and stores nothing.
   The address is put together by a script, so it does not sit in the page source as plain text.
2. **My GitHub profile**, which also works when scripts are switched off.

No phone number or messenger account is published.

The privacy statement on the Contact page says, in all three languages:

- the site sets no cookies of its own and uses no analytics;
- the hosting provider's browser check sets one technical cookie, which I cannot switch off;
- the site loads nothing from other websites;
- it stores no personal data, and the contact form sends nothing to the site;
- the visitor's own browser keeps three things and nothing else: the language, whether sound is on
  and, until the tab is closed, the place in the melody.
