# arche-web

**Arche** (ἀρχή, "ar-KAY") is Greek for the beginning: the first thing everything else comes from.

The web half of Arche, a starting point for small production apps: React, Vite, Tailwind and shadcn/ui, talking to [arche-api](https://github.com/KJ-77/arche-api) through types generated from its documentation.

## Run it

Start `arche-api` first (its README has the steps), then:

```sh
pnpm install
pnpm dev
```

Open http://localhost:5180 and sign in with any email address.

## How it's organised

| Folder                 | What lives there                                                                             |
| ---------------------- | -------------------------------------------------------------------------------------------- |
| `src/pages/`           | Thin pages that only put features together                                                   |
| `src/features/<name>/` | A feature: its components, and its calls to the API                                          |
| `src/auth/`            | Signing in, behind one small interface, so the provider can change without touching a screen |
| `src/lib/api/`         | The typed API client. `schema.d.ts` is generated                                             |
| `src/components/ui/`   | shadcn/ui components                                                                         |

## Checks

`pnpm verify` runs everything at once: types, lint, formatting, folder boundaries, the generated API types, the production build, leaked secrets, vulnerable packages, and the app itself in a real browser. GitHub Actions runs the same command on every pull request.

The browser tests in [`test/`](test) use the production build against the real API, on a database that disappears afterwards. They need Chrome, Docker, and `arche-api` cloned next to this repo with its packages installed. Each title says in plain words what a person can do. When one fails, `npx playwright show-report node_modules/.cache/browser/report` replays it step by step.

On GitHub, the API is fetched for them. If its repo is private, that takes a deploy key that can only read it, as the secret `API_DEPLOY_KEY` here.

When the checks finish, a second workflow comments on the pull request with a one-page report. It gives the change a risk level, links to the exact lines worth reading, and says what can be skipped. `pnpm report` prints the same page for the files as they are now.

- **Low:** wording, styling, documentation or new tests. Nothing to read.
- **Normal:** a feature. The summary is enough.
- **High:** signing in, money, data, the build or the checks themselves. The report names the lines.

The report also shows every screen that looks different from `main`, before and after. The browser tests take the pictures, with `picture(page, 'a name')`, and the pipeline keeps them on the branch `screenshots`.

The rules are in [`scripts/risk-rules.ts`](scripts/risk-rules.ts), in plain order from top to bottom. The report always runs from `main`, so a pull request can't change how it is judged. [`ruleset-main.json`](.github/ruleset-main.json) holds the branch rules: changes reach `main` through a pull request with green checks.

## Releasing it

Vercel hosts it, and follows two branches:

- **`main`** is staging. Every merge shows up at the address Vercel gives that branch.
- **`production`** is what visitors get. Only the Release button moves it: Actions, Release, Run workflow. It refuses while a `TODO(launch)` is left in the code, or when the checks haven't passed with the latest change.

If a change needs a new version of the API, release the API first. To go back, use Instant Rollback on Vercel's Deployments page.

To set it up, import this repo into Vercel, choose `production` as the branch for the Production environment, and add `VITE_API_URL` twice: the production API's address for Production, and staging's for Preview.

## When the API changes

With `arche-api` cloned next to this repo, run `pnpm api:types`, then `pnpm typecheck`. Anything the change breaks here shows up as a type error.
