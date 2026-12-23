/** Which folder may use which. A broken rule usually means the code belongs somewhere else. */
export default {
  forbidden: [
    {
      name: 'no-circles',
      comment: 'Two files that need each other are one file, or need a third.',
      severity: 'error',
      from: {},
      to: { circular: true },
    },
    {
      name: 'features-stand-alone',
      comment: 'A feature can be deleted without breaking another. Shared code moves to components or lib.',
      severity: 'error',
      from: { path: '^src/features/([^/]+)/' },
      to: { path: '^src/features/', pathNot: '^src/features/$1/' },
    },
    {
      name: 'shared-code-knows-no-feature',
      severity: 'error',
      from: { path: '^src/(lib|auth|components)/' },
      to: { path: '^src/(features|pages)/' },
    },
    {
      name: 'pages-only-compose',
      comment: 'Pages put features together. Data and rules live in the features.',
      severity: 'error',
      from: { path: '^src/pages/' },
      to: { path: '^src/(lib|auth)/' },
    },
    {
      name: 'sign-in-provider-stays-hidden',
      comment: 'Everything goes through src/auth/auth.ts, so the provider can change without touching a screen.',
      severity: 'error',
      from: { pathNot: '^src/auth/' },
      to: { path: '^src/auth/', pathNot: '^src/auth/auth\\.ts$' },
    },
    {
      name: 'no-dev-packages-in-the-app',
      severity: 'error',
      from: { path: '^src/' },
      to: { dependencyTypes: ['npm-dev'], dependencyTypesNot: ['type-only'] },
    },
    { name: 'no-unknown-imports', severity: 'error', from: {}, to: { couldNotResolve: true } },
    {
      name: 'no-forgotten-files',
      comment: 'Nothing uses this file, and it uses nothing.',
      severity: 'error',
      from: { orphan: true, pathNot: '\\.d\\.ts$' },
      to: {},
    },
  ],
  options: {
    doNotFollow: { path: 'node_modules' },
    tsConfig: { fileName: 'tsconfig.json' },
    tsPreCompilationDeps: true,
    enhancedResolveOptions: { exportsFields: ['exports'], conditionNames: ['import', 'default', 'types'] },
  },
};
