/** What `pnpm verify` runs. Each one is an ordinary command, so any of them can also be run alone. */
export type Check = {
  name: string;
  command: string;
  env?: Record<string, string>;
  /** Shown beside the result: what to look for in the output, and how to say it. */
  detail?: [find: RegExp, say: string];
};

export const checks: Check[] = [
  { name: 'Types', command: 'tsc' },
  { name: 'Lint', command: 'eslint . --max-warnings 0' },
  { name: 'Formatting', command: 'prettier --check . --log-level warn' },
  { name: 'Boundaries', command: 'depcruise src --output-type err', detail: [/(\d+) modules/, '$1 files'] },
  { name: 'API types', command: 'openapi-typescript openapi.json -o src/lib/api/schema.d.ts --check' },
  {
    name: 'Build',
    command: 'vite build --outDir node_modules/.cache/verify-build --emptyOutDir',
    env: { VITE_API_URL: 'https://api.example.com' },
    detail: [/index-\S+\.js\s+.*gzip:\s+(\S+ kB)/, '$1 of JavaScript'],
  },
  // Uses the production build against the real API, from the repo next to this one.
  { name: 'Browser', command: 'playwright test', detail: [/(\d+) passed/, '$1 flows'] },
  { name: 'Risk rules', command: 'node --test "scripts/*.test.ts"', detail: [/pass (\d+)/, '$1 tests'] },
  { name: 'Secrets', command: 'secretlint "**/*" --maskSecrets' },
  // Only what reaches users. A weakness in a build tool can't be reached from the internet.
  // Without a connection it fails after a few seconds: not checked isn't the same as safe.
  {
    name: 'Packages',
    command: 'pnpm audit --prod --audit-level high --config.fetch-retries=1 --config.fetch-retry-mintimeout=2000',
  },
];
