import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { scan } from '../../tools/check-safety.js';
import { build } from '../../tools/build.js';

const root = fileURLToPath(new URL('../..', import.meta.url));

// The bad examples are put together from pieces, so that this file does not trip the scan itself.
const phone = ['+7', '701', '555', '01', '23'].join(' ');
const secret = `${'pass'}${'word'}: ${'hunter'}${'22222'}`;
const unfinished = `${'lorem'} ${'ipsum'} dolor`;
const keyBlock = `-----BEGIN ${'PRIVATE'} KEY-----`;

async function withFiles(files, check) {
  const folder = await mkdtemp(path.join(os.tmpdir(), 'kanich-website-scan-'));
  try {
    for (const [name, text] of Object.entries(files)) {
      await mkdir(path.dirname(path.join(folder, name)), { recursive: true });
      await writeFile(path.join(folder, name), text);
    }
    await check(folder);
  } finally {
    await rm(folder, { recursive: true, force: true });
  }
}

test('AC-23 the scan finds a phone number, a secret and a private key anywhere', async () => {
  await withFiles(
    {
      'docs/notes.md': `first line\ncall me: ${phone}\n`,
      'tools/config.js': `const ${secret};\n`,
      'key.txt': `${keyBlock}\n`,
    },
    async (folder) => {
      const findings = await scan(folder);
      assert.deepEqual(
        findings.map((f) => `${f.file}:${f.line} ${f.rule}`).sort(),
        ['docs/notes.md:2 phone number', 'key.txt:1 private key', 'tools/config.js:1 secret value'],
      );
    },
  );
});

test('AC-23 the scan finds unfinished text and grades in what becomes the website', async () => {
  await withFiles(
    {
      'content/en.json': `{ "lead": "${unfinished}" }\n`,
      'src/templates/page.js': `// ${'TO'}${'DO'} finish this\n`,
      'dist/en/index.html': `<p>My ${'G'}${'PA'} is high</p>\n`,
      'docs/plan.md': `${'TO'}${'DO'} is allowed in notes\n`,
    },
    async (folder) => {
      const findings = await scan(folder);
      assert.deepEqual(
        findings.map((f) => `${f.file}:${f.line} ${f.rule}`).sort(),
        ['content/en.json:1 unfinished text', 'dist/en/index.html:1 grade', 'src/templates/page.js:1 unfinished text'],
      );
    },
  );
});

test('AC-23 the scan finds a grade average written in English, Russian or Kazakh', async () => {
  await withFiles(
    {
      'content/en.json': `{ "a": "my ${'grade'} ${'point'} average is high" }\n`,
      'content/ru.json': `{ "a": "мой ${'средний'} ${'балл'} высокий" }\n`,
      'content/kk.json': `{ "a": "менің ${'орташа'} ${'балым'} жоғары" }\n`,
    },
    async (folder) => {
      const findings = await scan(folder);
      assert.deepEqual(
        findings.map((f) => `${f.file} ${f.rule}`).sort(),
        ['content/en.json grade', 'content/kk.json grade', 'content/ru.json grade'],
      );
    },
  );
});

test('AC-23 ordinary numbers and dates are not mistaken for phone numbers', async () => {
  await withFiles(
    { 'content/data.json': '{ "date": "2023-11-24", "rating": 1774, "prize": "100 000", "x": "80 240 1000 300" }\n' },
    async (folder) => assert.deepEqual(await scan(folder), []),
  );
});

test('AC-23 images, installed packages and the git folder are not read', async () => {
  await withFiles(
    {
      'node_modules/pkg/index.js': `const ${secret};\n`,
      '.git/config': `${secret}\n`,
      'docs/picture.png': `${phone}\n`,
    },
    async (folder) => assert.deepEqual(await scan(folder), []),
  );
});

test('AC-23 the repository is clean', async () => {
  assert.deepEqual(await scan(root), []);
});

test('AC-23 the built site is clean', async () => {
  const out = await mkdtemp(path.join(os.tmpdir(), 'kanich-website-site-'));
  try {
    await build({ contentDir: path.join(root, 'content'), srcDir: path.join(root, 'src'), outDir: out });
    assert.deepEqual(await scan(out, { everythingIsSite: true }), []);
  } finally {
    await rm(out, { recursive: true, force: true });
  }
});
