# Repository Guidelines

## Project Structure & Module Organization

- `app/`: Next.js App Router entrypoints (`app/layout.tsx`, `app/page.tsx`) and global styles (`app/globals.css`).
- `components/`: App-specific React components (e.g., `components/editor.tsx`, `components/hero.tsx`).
- `components/ui/`: Reusable UI primitives (Radix + shadcn/ui style). Treat as "generated-ish": keep edits focused and review diffs carefully when updating.
- `hooks/`: Shared React hooks (naming pattern: `use-*.ts`).
- `lib/`: Shared utilities (e.g., `lib/utils.ts`).
- `public/`: Static assets served at `/` (icons, placeholder images, `public/images/*`).
- `styles/`: Additional global styles (currently secondary to `app/globals.css`).

## Build, Test, and Development Commands

Package manager is `pnpm` (lockfile v9).

- `pnpm install`: Install dependencies.
- `pnpm dev`: Run local dev server (Next.js) with fast refresh.
- `pnpm build`: Production build.
- `pnpm start`: Run the production server (after `pnpm build`).
- `pnpm lint`: Lint the repo (runs `eslint .` if ESLint tooling is installed/configured).
- Optional typecheck: `pnpm exec tsc --noEmit` (recommended since `next.config.mjs` currently ignores TS build errors).

## Coding Style & Naming Conventions

- Language: TypeScript + React (Next.js).
- Formatting: follow existing style (2-space indent, no semicolons, double quotes).
- Imports: prefer the `@/*` path alias (see `tsconfig.json`) instead of deep relative paths.
- Naming:
  - React components: `PascalCase` component names; file names match existing conventions (`components/editor.tsx`, `components/ui/alert-dialog.tsx`).
  - Hooks: `useSomething` in `hooks/use-*.ts`.

## Testing Guidelines

No automated test runner is configured yet (no `test` script). For changes:

- Include clear manual verification steps in PRs (what to click/what should change).
- If you introduce non-UI logic in `lib/`, consider adding unit tests and a `pnpm test` script in the same PR.

## Commit & Pull Request Guidelines

This folder is not currently a Git repository, so there's no local commit-history convention to follow. Suggested defaults:

- Commits: use a simple Conventional Commits style (`feat: ...`, `fix: ...`, `chore: ...`).
- PRs: include a short description, screenshots for UI changes, and any follow-ups (e.g., "add tests", "add ESLint config").
- Don't commit secrets: `.env*` files are ignored by `.gitignore`; keep API keys out of the repo.
