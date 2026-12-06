# Testing

How the site is tested, what the last run showed, which defects the tests found, and what still has
to be checked by a person. The table that links every acceptance criterion to its tests and results is
generated: [traceability.md](traceability.md).

## 1. Approach

| Level | Tool | What it checks | Where |
|---|---|---|---|
| Unit | Node test runner (`node:test`) | Functions that take values and return values: escaping, language choice, form validation, mail link, content completeness, chart, note frequencies, rating-to-notes mapping; the files the build produces; the safety scan | `tests/unit/` |
| Browser | Playwright with the Edge and Chrome installed on my laptop | What only a browser can show: what fits on the first screen, navigation, language switching and memory, keyboard order and visible focus, form messages, both melodies, the error page, behaviour with scripts off, page weight, an automated accessibility scan (axe) | `tests/e2e/` |
| Manual | A person | What a program cannot judge: how it sounds, whether the mail program opens, a real phone, Firefox, the look compared with my style rules, the public address | [manual-checks.json](manual-checks.json) |

Rules I follow:

- Every test name starts with the acceptance criterion it checks, for example
  `AC-17 a higher rating never sounds lower than a lower rating`. One test is named after a requirement,
  `NFR-03`, because the requirement itself asks for an automated accessibility check.
- The test is committed before the code that makes it pass. In `git log` each `test(...)` commit is
  followed by its `feat(...)` or `fix(...)` commit.
- A failing test is never skipped or weakened. When a test itself was wrong, the commit that corrects it
  says why.
- The safety scan (secrets, phone numbers, addresses, grades, unfinished text) runs inside `npm test`
  on the repository and on a fresh build, so it cannot be forgotten.

## 2. How to run the tests

| Command | What happens |
|---|---|
| `npm test` | All unit tests, including the safety scan |
| `npm run test:e2e` | Builds the site and runs the browser tests against `dist/` on localhost |
| `$env:BASE_URL="https://24b032134.42web.io"; npx playwright test --project=edge-laptop` (PowerShell) | The same browser tests against the public site, one at a time and in one browser, because the host blocks a computer that sends many quick requests |
| `npm run trace` | Writes [traceability.md](traceability.md) from the results |

## 3. Environment

| Item | Version |
|---|---|
| Node.js | 20.18.1 |
| Playwright | 1.65.2 |
| Microsoft Edge | 158.0.4370.61 |
| Google Chrome | 158.0.8127.108 |
| Operating system | Windows 11 |

Browser tests run in three configurations: Edge at 1280×720, Edge at 375×667 with touch, Chrome at
1280×720.

## 4. Result of the last run

6 December 2026, on the built site on localhost:

| Level | Tests | Passed | Failed |
|---|---|---|---|
| Unit | 98 | 98 | 0 |
| Browser | 51 tests, 153 runs in the three configurations | 151 runs | 0 |
| Manual | 9 checks | recorded in [manual-checks.json](manual-checks.json) | |

Two of the 153 browser runs are skipped on purpose: the test for the height of touch targets (AC-11)
only makes sense at phone width, so it does not run in the two laptop configurations.

All 27 acceptance criteria have at least one passing automated test. For AC-27 the tests cover the
style rules a program can check (colours, fonts, edges, movement); the comparison of the pages with
my wireframe remains a manual check.

## 5. What the tests found

| # | Found by | Problem | What was done | Commit |
|---|---|---|---|---|
| 1 | Unit test `AC-19 every note of the saved melody is a note the piano has` | Bar 2 of Clair de Lune contains a double flat, `Bbb4`. `noteToFrequency` accepted only one sharp or flat and refused the note, so the melody would have stopped at its fifth step | The function now accepts up to two sharps or flats. One test had listed `Abb4` as an invalid name, which was wrong; it was corrected and a test for `Bbb4` added | `8934d1d` |
| 2 | Browser test `AC-14 valid input opens the mail program…` | The form started the mail program by assigning `location.href`. A test cannot observe that without really opening a mail program | The form now calls `window.open(link, '_self')`, which does the same for a visitor and can be replaced by a recorder in the test | `8f65fea` |
| 3 | Browser test `AC-19 while the rating melody plays, the browsing melody waits` | The test failed, but the site was right: the test scrolled to the Play button, and that scrolling had already played a step | The test now counts the steps played before it presses Play | `c031092` |
| 4 | Reading `git log` | The script that lands each test and its code as two commits continued after the failing run in row 1, so the first `audio.js` was committed together with the next test instead of in its own commit | Left as it is, because history is not rewritten in this project; the fix commit explains it. Later cycles stop on the first failure | `d8587b9`, `8934d1d` |
| 5 | Checking the prototype at 375 px | The wide and the phone layout of the chart were both visible, because one style rule was more specific than the rule that hides a layout | Selectors changed so that exactly one layout shows; now also checked by the browser test for AC-16 | before the first version |

## 6. Limits of these tests

- **Sound.** The browser tests replace the browser's sound engine with a recorder. They prove which
  notes the page asks for, in which order, and that nothing is asked for before a press. They do not
  prove what comes out of the speakers. That is a manual check by ear.
- **Firefox.** Playwright needs its own build of Firefox, which I did not download. Firefox is checked
  by hand.
- **Speed.** The 3-second check for the first content (AC-25) uses a simulated slow phone connection
  (1.6 Mbit/s, 150 ms delay) on my laptop, not a real phone on a real network.
- **Public site.** InfinityFree answers the first request of every visitor with its own browser check,
  which needs JavaScript. Tools that are not browsers cannot read the site, so the public site is
  tested with the same Playwright tests in a real browser, and AC-26 (scripts off) can only be shown on
  the built files.

## 7. Manual checks

The checks and their results are kept in [manual-checks.json](manual-checks.json) and appear in the
traceability table. They are: Kazakh letters on the public site (AC-06), my own phone (AC-10, AC-11),
keyboard use in Firefox (AC-12), the mail program really opening (AC-14), both melodies by ear (AC-17,
AC-19), the redirect to HTTPS with a valid certificate (AC-21) and the comparison with my wireframe
and style rules (AC-27).

## 8. Test with another person

The assignment asks for one test by someone who is not me. The tester gets the public address and
these five tasks, with no other explanation, and I watch without helping:

| # | Task | Criterion |
|---|---|---|
| 1 | Open the site and switch it to the language you read best | AC-03 |
| 2 | Find out what I study, in which year I am and when I graduate | AC-07 |
| 3 | Find my highest Codeforces rating and the date of that contest | AC-16 |
| 4 | Make the site play my rating as a melody, then stop it | AC-17 |
| 5 | Write me a short message through the site, up to the point where your mail program opens | AC-13, AC-14 |

For each task I note whether it was finished without help, roughly how long it took, and what the
tester said or hesitated over. Problems become entries in section 5 with their fix.

**State on 6 December 2026, 23:30:** this test was not carried out before the deadline, so there is
no result to record. The nine manual checks of section 7 are recorded as not run for the same reason.
