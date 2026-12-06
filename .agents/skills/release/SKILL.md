---
name: release
description: Checklist for preparing a release of the site for upload to InfinityFree. Use when the owner asks to prepare, package or tag a release. Stops before the upload, which only the owner performs.
---

# Prepare a release

The agent prepares and verifies the release. **The owner uploads it.** An agent never types, reads or
stores hosting credentials and never logs in to the hosting panel or FTP.

## Steps

1. **Clean state.** `git status` shows no uncommitted changes. If it does, stop and ask.
2. **All checks green.** Run every command listed in the Commands table of `AGENTS.md`
   (unit tests, safety scan, build, browser tests). Any failure stops the release.
3. **Fresh build.** Build into an empty `dist/`. Never upload a `dist/` that was edited by hand.
4. **Inspect the output.**
   - every page exists in `dist/kk/`, `dist/ru/` and `dist/en/`;
   - `dist/index.html`, `dist/404.html` and `dist/.htaccess` exist;
   - no source maps, test files, `.md` files, `node_modules` or dotfiles other than `.htaccess`;
   - no placeholder text and no personal data outside what `docs/02-content-privacy.md` marks public.
5. **Ask the owner for approval to tag.** After a yes: tag the commit (`vX.Y.Z`) and record the
   tag and commit id in `docs/07-launch.md`. Then ask for approval to push: the release commit and
   its tag must be on the remote before the hand-over, because the remote is the backup (NFR-10).
   Check with `git status -sb` that the branch is not ahead of the remote.
6. **Hand over.** Tell the owner exactly which folder to upload (the contents of `dist/` into
   `htdocs/`) and stop.

## After the owner uploads

7. Open the public address in a real browser first and look at one page in each language. Only
   when all three are there, run the browser tests against the public HTTPS address, one browser
   at a time (`--project=edge-laptop`), and record the results.
8. Check by hand what tests cannot: Kazakh letters render, the padlock is shown, sound works after a click.
9. Record in `docs/07-launch.md`: public URL, date, tag, commit id, and any hosting limitation observed.

## Rules

- A release that fails any check is not uploaded "just for now".
- Pushing tags or commits to the remote needs the owner's approval each time.
- Command-line tools such as `curl` cannot pass InfinityFree's browser check; a failed `curl` does not
  mean the site is down. Verify with a real browser.
- InfinityFree answers many quick requests, above all requests for addresses that do not exist, with
  `429 Too Many Requests - Scanner activity detected` and then refuses that computer for about an
  hour. Never run the whole test set in parallel against the public site, and do not probe it with
  lists of addresses. A 429 means: stop and wait, do not retry.
