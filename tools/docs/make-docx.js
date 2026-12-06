// Builds the Word files of the submission from the Markdown in docs/.
//
// How: for each Word file it joins the chapters in order, changes what only works on GitHub
// (links between files, picture paths, table column widths) and hands the text to pandoc
// (https://pandoc.org, installed separately), which writes the .docx with the styles of
// tools/docs/reference.docx. That file is pandoc's default template with A4 pages, page numbers,
// bordered tables and each chapter on a new page; it can be changed in Word.
//
// The Word files are where the final editing happens, and the PDFs are exported from Word.
// So this script never overwrites a Word file that exists, unless it is called with --force.
//
// Usage: node tools/docs/make-docx.js [--force] [--to <folder>]

import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

const REPOSITORY = 'https://github.com/KKanich/personal-website';
const TEMPLATE = 'tools/docs/reference.docx';
// Pandoc's own Markdown, because only that reader takes column widths from the table source.
// The two switches make it read the files the way GitHub shows them: quotes and dashes stay as
// typed, and a list may follow a paragraph without an empty line between them.
const FORMAT = 'markdown-smart+lists_without_preceding_blankline';

const markdownIn = (folder) =>
  readdirSync(folder).filter((name) => name.endsWith('.md')).sort().map((name) => `${folder}/${name}`);

const BOOKS = [
  {
    output: 'deliverables/01_Report.docx',
    title: 'Kanich Website',
    subtitle: 'A personal website in Kazakh, Russian and English. Report for TSIS #01, Software Engineering',
    chapters: [
      'docs/01-requirements.md',
      'docs/02-content-privacy.md',
      'docs/03-design.md',
      'docs/04-testing.md',
      'docs/traceability.md',
      'docs/05-security.md',
      'docs/06-ai-workflow.md',
      'docs/07-launch.md',
      'docs/reflection.md',
      'docs/00-owner-brief.md',
    ],
  },
  {
    output: 'deliverables/03_AI_Evidence.docx',
    title: 'Kanich Website',
    subtitle: 'Evidence of work with the AI assistant. TSIS #01, Software Engineering',
    chapters: ['docs/06-ai-workflow.md', ...markdownIn('docs/ai-evidence')],
  },
];

// The cells of one table row: "| a | b |" gives ["a", "b"]. A pipe written as \| stays in its cell.
const cells = (row) => row.trim().split(/(?<!\\)\|/).slice(1, -1).map((cell) => cell.trim());

// How much room a cell needs: its text without the address of a link.
const roomFor = (cell) => cell.replace(/\]\([^)]*\)/g, ']').length;

// Pandoc sizes the columns of a wide table by the dashes under its header. The files use |---|---|,
// which would make every column equally wide. Here the dashes are rewritten to follow the longest
// cell of each column, within limits, so a column of numbers stays narrow.
function balanceTables(text) {
  const lines = text.split('\n');
  for (let i = 1; i < lines.length; i += 1) {
    const marks = cells(lines[i]);
    const isSeparator = lines[i].startsWith('|') && marks.length > 0 && marks.every((mark) => /^:?-+:?$/.test(mark));
    if (!isSeparator) continue;

    let end = i + 1;
    while (end < lines.length && lines[end].startsWith('|')) end += 1;
    const rows = [lines[i - 1], ...lines.slice(i + 1, end)].map(cells);

    const dashes = marks.map((mark, column) => {
      const longest = Math.max(...rows.map((row) => roomFor(row[column] ?? '')));
      const width = Math.min(Math.max(longest, 7), 45);
      const left = mark.startsWith(':') ? ':' : '-';
      const right = mark.endsWith(':') ? ':' : '-';
      return left + '-'.repeat(width) + right;
    });
    lines[i] = `|${dashes.join('|')}|`;
  }
  return lines.join('\n');
}

// The width in centimetres at which a PNG picture fits on an A4 page under a heading and some text (17 × 18 cm).
// Bytes 16–23 of a PNG file hold its width and height in pixels.
function fittingWidth(file) {
  const png = readFileSync(file);
  const pixelsWide = png.readUInt32BE(16);
  const pixelsHigh = png.readUInt32BE(20);
  return Math.min(17, (18 * pixelsWide) / pixelsHigh).toFixed(1);
}

// A link to another file of the repository works on GitHub but not in Word: point it at GitHub.
// A picture gets its path from the repository root, where pandoc is started, and a width.
function fixLinks(text, folder) {
  return text.replace(/(!?)\[([^\]]*)\]\(([^)\s]+)\)/g, (whole, picture, label, target) => {
    if (/^(https?:|mailto:|#)/.test(target)) return whole;
    const file = path.posix.join(folder, target);
    if (picture) return `![${label}](${file}){width=${fittingWidth(file)}cm}`;
    const view = target.endsWith('/') ? 'tree' : 'blob';
    return `[${label}](${REPOSITORY}/${view}/main/${file})`;
  });
}

const force = process.argv.includes('--force');
// "--to <folder>" writes the Word files into another folder, so files open in Word are left alone.
const toFolder = process.argv.includes('--to') ? process.argv[process.argv.indexOf('--to') + 1] : null;
let failed = false;

for (const original of BOOKS) {
  const book = toFolder ? { ...original, output: path.posix.join(toFolder, path.posix.basename(original.output)) } : original;
  if (existsSync(book.output) && !force) {
    console.log(`${book.output}: exists, left as it is (use --force to build it again)`);
    continue;
  }

  const present = book.chapters.filter((file) => existsSync(file));
  const absent = book.chapters.filter((file) => !existsSync(file));
  const text = present
    .map((file) => fixLinks(balanceTables(readFileSync(file, 'utf8').replace(/\r\n/g, '\n')), path.posix.dirname(file)))
    .join('\n\n');

  mkdirSync(path.dirname(book.output), { recursive: true });
  const pandoc = spawnSync(
    'pandoc',
    ['-f', FORMAT, '-t', 'docx', '--reference-doc', TEMPLATE, '--toc', '--toc-depth=2',
      '-M', `title=${book.title}`, '-M', `subtitle=${book.subtitle}`, '-o', book.output],
    { input: text, encoding: 'utf8' },
  );

  if (pandoc.error || pandoc.status !== 0) {
    failed = true;
    console.error(`${book.output}: pandoc failed. ${pandoc.error?.message ?? pandoc.stderr}`);
    continue;
  }
  if (pandoc.stderr) console.error(pandoc.stderr.trim());
  console.log(`${book.output}: ${present.length} chapters`);
  for (const file of absent) console.log(`  not written yet, left out: ${file}`);
}

process.exitCode = failed ? 1 : 0;
