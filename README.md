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

| Folder | What lives there |
|---|---|
| `src/pages/` | Thin pages that only put features together |
| `src/features/<name>/` | A feature: its components, and its calls to the API |
| `src/auth/` | Signing in, behind one small interface, so the provider can change without touching a screen |
| `src/lib/api/` | The typed API client. `schema.d.ts` is generated |
| `src/components/ui/` | shadcn/ui components |

## When the API changes

With `arche-api` cloned next to this repo, run `pnpm api:types`, then `pnpm typecheck`. Anything the change breaks here shows up as a type error.
