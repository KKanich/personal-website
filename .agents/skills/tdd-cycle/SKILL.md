---
name: tdd-cycle
description: Red-green-refactor procedure for this repository. Use before adding or changing any behaviour in tools/ (except the document glue in tools/docs/) or src/assets/js/, so that a failing node:test named after its acceptance criterion exists before the code does.
---

# TDD cycle

Every behaviour in this project is tied to an acceptance criterion (`AC-nn`) in `docs/01-requirements.md`.
The test proves the criterion; the commit history proves the test came first.

## Steps

1. **Find the criterion.** Open `docs/01-requirements.md` and locate the `AC-nn` this change serves.
   If there is none, stop and ask the owner whether to add one. Do not invent an ID.
2. **Red.** Add a test in `tests/unit/<module>.test.js`:
   - use `node:test` and `node:assert/strict` only;
   - start the test name with the ID: `test('AC-07 maps the lowest rating to the lowest note', ...)`;
   - test behaviour through the public function, not internals.
3. **Run and read the failure.** `npm test`. The test must fail because the behaviour is missing,
   not because of a typo or a wrong import. Fix the test until the failure message is the right one.
4. **Commit the failing test.** Subject: `test(<area>): AC-nn <what is expected>`.
5. **Green.** Write the smallest code that makes the test pass. No extra options, no speculative cases.
6. **Run everything.** `npm test` must be fully green. Commit: `feat(<area>): <what now works> (AC-nn)`.
7. **Refactor** only while green, in its own commit: `refactor(<area>): <what got simpler>`.

## Rules

- One criterion per cycle. If a second idea appears, write it down and finish the current cycle first.
- Pure logic (mapping, validation, rendering to strings) is unit-tested. Browser behaviour
  (focus, sound, layout) is covered by Playwright tests in `tests/e2e/`, also named with the ID.
- Never weaken or delete a test to make it pass. If a test is wrong, say why in the commit message.
- Never mark a test as skipped to get a green run.
- A bug gets a failing test that reproduces it before the fix.

## Edge cases to consider for every pure function

Empty input, a single item, equal values, the minimum and maximum of the range, unexpected types,
and text containing `<`, `&` or quotes.
