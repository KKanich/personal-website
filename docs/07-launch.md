# Launch record

Where the site is published, what was checked on the public address, and what the free hosting limits.

## 1. Publication

| | |
|---|---|
| Public address | <https://24b032134.42web.io> |
| Host | InfinityFree, free plan |
| Uploaded | 6 December 2026, by me. The upload is the contents of `dist/` placed in `/htdocs` |
| Built from commit | First upload: `1b5deb1`. Final upload: built at 22:37 from `f8e5401` and on the server at 23:20 |
| Source | <https://github.com/KKanich/personal-website> |
| Release tag | `v1.0.0`: the source of the build that is on the server. The commits after it change records only; the id of the last one is in `04_Demo.txt` |
| Launch date | 6 December 2026 |

## 2. First check of the public address

6 December 2026, 19:48 to 19:51, in a Chromium browser on my laptop.

| Check | Result | What was seen |
|---|---|---|
| `http://` arrives on `https://` | Passed | `http://24b032134.42web.io/` ended on `https://24b032134.42web.io/en/index.html`; the page loaded without a certificate error |
| The server sends my security headers | Passed | Content-Security-Policy with `frame-ancestors 'none'`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer` and Permissions-Policy arrive on pages, styles, scripts and data, with the values written in `.htaccess` |
| An unknown address shows my error page | Passed | Status 404 and the page "Page not found — Rating Sonata" |
| The host adds nothing to my pages | Passed for six files | Start page, English home page, error page, style sheet, `main.js` and `melody.json` have the same length as the files in `dist/`; the only script element in the pages is my own |
| Folder addresses do not list files | Not finished | `/assets/` and `/assets/js/` answer with a redirect and no list; where the redirect leads was not followed |
| All three languages are there | **Failed** | Every address under `/kk/` and `/ru/` answered with my error page. Only the English pages were on the server: the folders `kk` and `ru` had not arrived |
| Browser tests against the public address | Stopped | See below |

**The test run.** The browser tests were started against the public address three at a time. The
English tests that ran passed (AC-01, AC-02). The Kazakh and Russian tests failed, each with "404"
where the name was expected, which is how the missing folders were found. After about a minute the
host answered every request with `429 Too Many Requests - Scanner activity detected` and a waiting
time of 59 minutes, and the run was stopped. It gives no result for the other criteria.

What changed because of it: against the public address the tests now run one at a time, in one
browser, and stop at the third failure (`playwright.config.js`). The release procedure says to look
at one page in each language by hand before any automated run.

**Second look, 6 December 2026, 23:12.** By hand, in the same browser, five addresses and no
automated run:

| Check | Result | What was seen |
|---|---|---|
| All three languages are there | Passed | `/kk/education.html`, `/ru/education.html` and `/en/education.html` answered with status 200, each with its own `html lang` and its own text |
| The start page is there | Passed | `/` answered with status 200 and its three language links |
| The server has the final build | **Failed** | The header still showed the old name "Rating Sonata", and `lang.js` on the server still chose the language from the browser setting. The final commit names the site "Kanich Website" and makes the start page wait (AC-05) |
| Browser tests against the public address | Not repeated | A complete run only makes sense on the final build |

**Third look, 6 December 2026, 23:20, after I uploaded the final build.** By hand, in the same
browser, ten addresses read fresh from the server:

| Check | Result | What was seen |
|---|---|---|
| The server has the final build in all three languages | Passed | `/kk/education.html`, `/ru/education.html` and `/en/education.html`: status 200, each in its own language, header name "Kanich Website" |
| The start page waits for a choice | Passed | `/` has its three language links, and `lang.js` on the server no longer reads the browser language |
| The host adds nothing to my pages | Passed for eight files | The start page, the three education pages, the Kazakh achievements page, the English home page, `lang.js` and `scroll-points.js` have the same length as the files in `dist/` |
| The server sends my security header | Passed | Content-Security-Policy arrives with the start page |
| The photo is there and light | Passed | `/assets/img/kanat.jpg`: status 200, 199 KiB |

**A short run of the browser tests against the public address**, 23:20 to 23:21, one at a time, in
Edge at 1280×720: the 17 tests for AC-01 to AC-05 and AC-24. 16 passed: first screen, navigation,
language switching, the remembered language and the start page that waits, in all three languages.
The test for AC-24 failed on one point: the first answer to an unknown address had status 200, not 404. By hand at 23:22, in a browser that had already passed the host's check, the same address
answered with status 404 and my error page in three languages. So the page is right. The likely cause is that
a new browser meets the host's check before it meets my page; I did not confirm this. The other criteria were not run against
the public address.

## 3. Hosting limitations observed

| Limitation | Effect on the site |
|---|---|
| Browser check on the first visit: the host sets the cookie `__test` with a script and adds `?i=1` to the address once | A visitor without JavaScript does not get past it. Programs that are not browsers get no page, so the site cannot be checked with command-line tools. The privacy statement names the cookie |
| Many quick requests, above all for addresses that do not exist, are taken for a scan: `429 Too Many Requests`, then about an hour of refusal for that computer | Automated tests must be slow and few. A normal visitor is not affected |
| The host sends pages, styles and scripts with a cache lifetime of 30 days (`Cache-Control: max-age=2592000`) | After an update, a visitor who was on the site before may see the old version until they reload the page |

## 4. Still to do

Open at the time of submission:

- A complete run of the browser tests against the public address, one at a time. The short run
  above covers six criteria.
- Find out where the redirect of the folder addresses leads.
- Screenshots of the public site on laptop and phone. The screenshots in
  [screenshots/](screenshots/) show the first version on my laptop.
