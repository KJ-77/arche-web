// How much attention a change needs. The first rule that fits a file decides, from top to bottom, and the
// pull request takes the level of its riskiest file. A file no rule fits counts as high.
//
//   low      nothing to read
//   normal   the summary is enough
//   high     somebody reads the lines
import {
  type LineRule,
  type Rule,
  addsPackagesOrCommands,
  onlyAddsLines,
  onlyWordingOrStyling,
  removesTests,
} from './risk.ts';

const tests = ['test/**', 'scripts/**/*.test.ts'];

export const rules: Rule[] = [
  { level: 'high', files: tests, when: removesTests, what: 'removed tests' },
  { level: 'low', files: tests, when: onlyAddsLines, what: 'new tests' },

  // One line here can publish a file, leave one out, or hide its changes from a pull request.
  { level: 'high', files: ['**/.gitignore', '**/.gitattributes'], what: 'which files get committed and shown' },

  // The checks can't be loosened without somebody looking.
  {
    level: 'high',
    files: [
      '.github/**',
      'scripts/**',
      'eslint.config.js',
      'playwright.config.ts',
      'test/app.ts',
      '.dependency-cruiser.mjs',
      '.secretlint*',
      'tsconfig.json',
    ],
    what: 'the checks themselves',
  },
  { level: 'high', files: ['src/auth/**', 'src/lib/api/client.ts'], what: 'how people sign in and stay signed in' },
  { level: 'high', files: ['package.json'], when: addsPackagesOrCommands, what: 'a new package or command' },
  {
    level: 'high',
    files: ['pnpm-workspace.yaml', 'vite.config.ts', 'vercel.json', '.env.example', '.node-version'],
    what: 'how the app is built and served',
  },

  { level: 'low', files: ['**/*.md', 'LICENSE'], what: 'documentation' },
  { level: 'low', files: ['public/**', 'src/**/*.css'], what: 'styling' },
  { level: 'low', files: ['src/**/*.tsx'], when: onlyWordingOrStyling, what: 'wording and styling' },
  {
    level: 'low',
    files: ['.prettier*', 'components.json'],
    what: 'editor and formatting settings',
  },

  {
    level: 'normal',
    files: ['openapi.json', 'src/lib/api/schema.d.ts'],
    what: 'generated from the API',
    generated: true,
  },
  { level: 'normal', files: ['package.json', 'pnpm-lock.yaml'], what: 'package versions', generated: true },
  { level: 'normal', files: ['src/components/ui/**'], what: 'library components' },
  { level: 'normal', files: tests, what: 'changed tests' },
  { level: 'high', files: ['src/features/sign-in/**'], what: 'how people sign in and stay signed in' },
  // Only what's named here. A new file or folder beside these counts as high until a rule says what it is,
  // because it may well be the most sensitive one.
  {
    level: 'normal',
    files: ['src/features/**', 'src/pages/**', 'src/components/**', 'src/*.tsx', 'src/vite-env.d.ts', 'index.html'],
    what: 'app code',
  },
];

// Lines that are high risk wherever they turn up, added or removed.
export const lineRules: LineRule[] = [
  {
    files: ['src/**/*.tsx', 'index.html'],
    pattern: /[\w.+-]+@[\w-]+\.\w{2,}|\+\d[\d\s()-]{7,}\d|\b0\d[\d\s-]{6,}\d\b|https?:\/\/|\b(tel|mailto|wa\.me)\b/i,
    what: 'a contact detail or link that people will use',
  },
  {
    files: ['src/**'],
    pattern: /\b(price|amount|currency|refund|invoice|payment|discount|commission|checkout)/i,
    what: 'money',
  },
  {
    files: ['src/**'],
    pattern: /dangerouslySetInnerHTML|\beval\(|new Function\(/,
    what: 'a way to run code from data',
  },
];
