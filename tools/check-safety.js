// Looks for things that must never be published: secrets, private keys, phone numbers,
// grades, home addresses and unfinished text. Used by the tests and from the command line.
//
// Usage: node tools/check-safety.js [folder]     (default: the project folder)

import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const SKIP_FOLDERS = new Set(['.git', 'node_modules', 'test-results', 'playwright-report', 'deliverables']);
const SKIP_FILES = new Set(['package-lock.json']);
const TEXT_ENDINGS = new Set(['', '.html', '.css', '.js', '.mjs', '.json', '.md', '.txt', '.svg', '.mmd', '.yml', '.yaml']);

// Checked in every text file of the project.
const EVERYWHERE = [
  { rule: 'private key', pattern: /-----BEGIN [A-Z ]*PRIVATE KEY-----/ },
  { rule: 'secret value', pattern: /\b(password|passwd|secret|token|api[_-]?key)\b\s*[:=]\s*["']?[\w!@#$%^&*-]{6,}/i },
  { rule: 'phone number', pattern: /(?<![\d.])(\+7|8)[\s(-]*\d{3}[\s)-]*\d{3}[\s-]?\d{2}[\s-]?\d{2}(?![\d.])/ },
];

// Checked only in what becomes the website: the content, the source and the built pages.
const SITE_FOLDERS = ['content', 'src', 'dist'];
const SITE_ONLY = [
  { rule: 'unfinished text', pattern: /\b(lorem ipsum|todo|fixme|tbd|xxx)\b/i },
  { rule: 'grade', pattern: /\bGPA\b|grade point|средн\S* балл|орташа бал/i },
  { rule: 'home address', pattern: /(улица|ул\.|көшесі|микрорайон|\bstreet\b|\bapartment\b)/i },
];

// Walks through a folder and gives back every text file in it.
async function* textFiles(folder) {
  for (const entry of await readdir(folder, { withFileTypes: true })) {
    const full = path.join(folder, entry.name);
    if (entry.isDirectory()) {
      if (!SKIP_FOLDERS.has(entry.name)) yield* textFiles(full);
    } else if (!SKIP_FILES.has(entry.name) && TEXT_ENDINGS.has(path.extname(entry.name))) {
      yield full;
    }
  }
}

// Returns one finding per line and rule: { file, line, rule }.
export async function scan(root, { everythingIsSite = false } = {}) {
  const findings = [];
  for await (const full of textFiles(root)) {
    const file = path.relative(root, full).split(path.sep).join('/');
    const isSite = everythingIsSite || SITE_FOLDERS.some((folder) => file.startsWith(`${folder}/`));
    const rules = isSite ? [...EVERYWHERE, ...SITE_ONLY] : EVERYWHERE;

    const lines = (await readFile(full, 'utf8')).split('\n');
    lines.forEach((text, index) => {
      for (const { rule, pattern } of rules) {
        if (pattern.test(text)) findings.push({ file, line: index + 1, rule });
      }
    });
  }
  return findings;
}

// Runs only when this file is started directly, not when a test imports it.
if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const findings = await scan(process.argv[2] ?? '.');
  for (const finding of findings) console.log(`${finding.file}:${finding.line}  ${finding.rule}`);
  console.log(findings.length === 0 ? 'Safety scan: clean' : `Safety scan: ${findings.length} finding(s)`);
  process.exit(findings.length === 0 ? 0 : 1);
}
