import assert from 'node:assert/strict';
import { it } from 'node:test';
import { lineRules, rules } from './risk-rules.ts';
import { type Level, assess } from './risk.ts';
import { type Versions, changed, json } from './test-helpers.ts';

const edited = { before: 'a', after: 'b' };
const page = (body: string) => `export const Page = () => (\n${body}\n);`;
const screen = (before: string, after: string) => ({ before: page(before), after: page(after) });
const cases: [name: string, level: Level, file: string, versions: Versions, from?: string][] = [
  ['documentation', 'low', 'README.md', edited],
  ['styling', 'low', 'src/index.css', edited],
  ['the words of a screen', 'low', 'src/pages/a.tsx', screen('<p>Hello</p>', '<p>Hello there</p>')],
  ['what a button does', 'normal', 'src/pages/a.tsx', screen('<b onClick={a}>Go</b>', '<b onClick={b}>Go</b>')],
  ['an email address people will use', 'high', 'src/pages/a.tsx', screen('<p>a@old.com</p>', '<p>a@new.com</p>')],
  [
    'a phone number people will use',
    'high',
    'src/pages/a.tsx',
    screen('<p>+961 1 234 567</p>', '<p>+961 1 234 568</p>'),
  ],
  ['a local phone number', 'high', 'src/pages/a.tsx', screen('<p>01 234 567</p>', '<p>01 234 568</p>')],
  ['a link to another site', 'high', 'src/pages/a.tsx', screen('<a>x</a>', '<a href="https://x.com">x</a>')],
  ['a feature', 'normal', 'src/features/notes/notes-list.tsx', edited],
  ['the types generated from the API', 'normal', 'src/lib/api/schema.d.ts', edited],
  ['new tests', 'low', 'test/a.test.ts', { after: "it('works', f);" }],
  ['a removed test', 'high', 'test/a.test.ts', { before: "it('a', f);\nit('b', f);", after: "it('a', f);" }],
  [
    'a newer version of a package',
    'normal',
    'package.json',
    { before: json({ dependencies: { a: '1.0.0' } }), after: json({ dependencies: { a: '1.0.1' } }) },
  ],
  ['a new package', 'high', 'package.json', { before: json({}), after: json({ dependencies: { a: '1.0.0' } }) }],
  ['money', 'high', 'src/features/cart/total.ts', { after: 'const total = price * 2;' }],
  ['HTML taken from data', 'high', 'src/features/notes/note.tsx', { after: '<p dangerouslySetInnerHTML={x} />' }],
  ['signing in', 'high', 'src/auth/local.ts', edited],
  ['how requests prove who sent them', 'high', 'src/lib/api/client.ts', edited],
  ['a file leaving the sign-in folder', 'high', 'src/lib/token.ts', edited, 'src/auth/token.ts'],
  ['how the app is served', 'high', 'vercel.json', edited],
  ['which files stay out of the repo', 'high', '.gitignore', { before: 'local/', after: '' }],
  ['which changes a pull request hides', 'high', '.gitattributes', { after: 'src/** -diff' }],
  ['a .gitignore inside a folder', 'high', 'src/.gitignore', { after: '*.ts' }],
  ['the pipeline', 'high', '.github/workflows/checks.yml', edited],
  ['these rules', 'high', 'scripts/risk-rules.ts', edited],
  ['the screens for signing in', 'high', 'src/features/sign-in/reset-form.tsx', edited],
  ['the words on those screens', 'low', 'src/features/sign-in/a.tsx', screen('<p>Hello</p>', '<p>Hello there</p>')],
  ['a new folder in the app', 'high', 'src/workers/sync.ts', { after: 'x' }],
  ['a file no rule knows', 'high', 'Dockerfile', { after: 'FROM node' }],
];

for (const [name, level, file, versions, from] of cases) {
  it(`is ${level} for ${name}`, () => {
    const { change, read } = changed(file, versions, from);
    assert.equal(assess(change, rules, lineRules, read).level, level);
  });
}
