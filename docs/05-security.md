# Security and privacy review

What on this site could be attacked or could leak, what I did about it, how each measure is checked,
and which risks I accept. It covers the built site, the repository and the way I publish.

## 1. What the site is, from an attacker's point of view

- Seventeen static HTML pages, one stylesheet, seven small scripts and one data file. Nothing runs on
  the server: no PHP, no database, no login, no upload, no API.
- One form. It never submits: a script checks the input and opens the visitor's own mail program.
- Nothing is loaded from another domain. There are no runtime dependencies.
- The browser stores three small values and no personal data (section 4).
- Two things are outside my files: the hosting company's browser check with its cookie, and my accounts
  at InfinityFree and GitHub.

What is worth protecting: the visitor's privacy, the truthfulness of what the pages say about me, my
mail address, and my two accounts.

## 2. Threats and measures

| # | Threat | Measure | How it is checked |
|---|---|---|---|
| 1 | Text that contains HTML ends up running as script (XSS), for example through a contest name in the Codeforces data or a typo in a content file | Every value passes through `escapeHtml` before it enters a page. Scripts change the page only through `textContent` and attributes; there is no `innerHTML`, `eval` or `document.write` in `src/` | Unit tests AC-22 for the helper, the chart and the built pages |
| 2 | Something injects a script or loads one from elsewhere | Content-Security-Policy in every page and as a server header: `default-src 'none'`, scripts, styles, images and data only from the site itself, no inline script or style | Unit test AC-22 on all 17 files; browser test AC-22 reports any policy violation |
| 3 | A visitor's input adds recipients or mail headers to the message | Each part of the mail link is encoded with `encodeURIComponent`; name and address are reduced to one line; lengths are limited (100 and 2000 characters) | Unit tests AC-13 and AC-14 |
| 4 | Someone reads or changes the pages on the way to the visitor | `.htaccess` redirects every `http://` request to `https://` | Unit test AC-21 on the file; on the public site after upload (section 6) |
| 5 | The site is shown inside a frame on another site to trick clicks | `X-Frame-Options: DENY` and `frame-ancestors 'none'` as server headers | After upload (section 6). There is nothing to click that changes anything, so the impact is small |
| 6 | Tracking of visitors | No analytics, no cookies of my own, no fonts, images or scripts from other domains, `Referrer-Policy: no-referrer`, external links carry `rel="noopener noreferrer"` | Unit test AC-22 lists every address in every page; browser tests AC-13 and AC-14 check that the form causes no request |
| 7 | Private details published by mistake: phone, address, grades, other people's names | Content is classified in [02-content-privacy.md](02-content-privacy.md) before it is written. A scan looks for phone numbers, address words, grades and unfinished text | Unit tests AC-23 run the scan on the repository and on a fresh build in every `npm test` |
| 8 | Address harvesting | My address is not written in any page. A script joins its two halves only when a valid message is ready | Unit test AC-14. A harvester that runs scripts and reads attributes could still rebuild it; this only stops the simple ones |
| 9 | A secret ends up in the repository | The project has no secret. Hosting credentials are typed by me in the host's own page and nowhere else. `.gitignore` excludes `.env`, key files and credential files; the scan looks for keys and secret-looking values | Unit tests AC-23 |
| 10 | A vulnerable dependency | The deployed site has none. Development tools are three: Playwright, axe-core and Mermaid | `npm audit --omit=dev`: 0 vulnerabilities. `npm audit`: 2 of low severity, see section 5 |
| 11 | Visitors can list the files of a folder | `Options -Indexes` in `.htaccess` | Unit test AC-21 on the file; on the public site after upload |
| 12 | Sound used against the visitor's will | No sound engine is created before a press; sound is off by default; switching sound off silences everything at once, the rating melody included. The rating melody starts only from its own Play button, which becomes Stop while it plays | Browser tests AC-18 and AC-19 |
| 13 | The site or my account is lost | The whole site is rebuilt from the repository with `npm run build`. The repository is on my laptop and on GitHub, and each release has a tag | The tag and commit of each release are written in the launch record |

## 3. What a visitor's input can reach

| Input | Where it goes | Limit |
|---|---|---|
| Name, address, message in the form | Checked in the browser, then placed into a `mailto:` link that the visitor's own mail program opens | Never sent to my site, never stored |
| Language link pressed | `localStorage`, key `lang` | Only `kk`, `ru` or `en` are accepted when it is read back |
| Sound switch | `localStorage`, key `sound` | Only the exact value `on` switches sound on |
| Place in the melody | `sessionStorage`, key `melodyStep` | Read as a whole number; anything else counts as the start |
| Address typed in the address bar | The web server | An unknown address gets the static error page |

## 4. What is stored, and where

| Where | What | Personal data |
|---|---|---|
| Visitor's browser, `localStorage` | Chosen language; sound on or off | No |
| Visitor's browser, `sessionStorage` | Place in the melody, until the tab is closed | No |
| Cookie `__test` | Set by InfinityFree's browser check, not by my files. My site neither reads nor needs it | Decided by the host; I cannot switch it off |
| My site, the server | Nothing | — |

The privacy statement on the Contact page says this in all three languages.

## 5. Accepted risks

| Risk | Why I accept it |
|---|---|
| `npm audit` reports two low-severity findings: KaTeX ([GHSA-238p-pmpm-9mq7](https://github.com/advisories/GHSA-238p-pmpm-9mq7)) inside Mermaid | Mermaid only renders my own diagram files on my laptop. It is not part of the site and never sees outside input. The offered fix is a downgrade to Mermaid 10.8.0 |
| The host's browser check sets a cookie and needs JavaScript on the first visit | It belongs to the free hosting. The privacy statement names it, and the hosting limitations in the launch record explain it |
| The policy inside the page cannot forbid framing; only the server header can | If the host ignores my headers, framing stays possible. Nothing on the site can be misused through a frame |
| The mail address becomes visible to the visitor's mail program, and to harvesters that run scripts | A contact address has to be reachable. It is my university address, classified as public |
| The rating history shows how I did in every contest, including bad ones | It is public on Codeforces already, and showing it is the point of the site |

## 6. Checks on the public site

These can only be done after the upload. Their results go into the launch record.

| Check | How |
|---|---|
| `http://` arrives on `https://` and the certificate is valid | Open the address with `http://` in a browser; look at the padlock |
| The server sends my security headers | Browser developer tools, Network tab, response headers of a page |
| Folder addresses such as `/assets/` do not list files | Open them in a browser |
| An unknown address shows my error page | Open one |
| The pages request nothing from other domains | Developer tools, Network tab, on each page type; and the browser tests with `BASE_URL` |
| The host adds nothing to my pages | Compare the source of one public page with the same file in `dist/` |
