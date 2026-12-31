# ts-preset-ianf-strict-2

See README.md.

## Checks

Every linter, analyzer and unit test runs from the git pre-commit hook, `.githooks/pre-commit`, which `task setup`
turns on. It runs `task pre-commit`, the fast local gate, which adds what the fixers changed to the commit. That task
refuses to run while the working tree has unstaged changes or untracked files, so commit with
`git add -A && git commit -m "…"`, and stage everything before running it by hand. No Claude Code hook checks this
project.

Run each as `devbox run -- task <name>`:

| Task                      | Runs                                                                                                                                                                                                                                                                                                                    |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `fix`                     | Every fixer, fixes applied: `pnpm install`, ESLint's fixes, Prettier. Fails only when a tool errors, never on a finding it can't fix                                                                                                                                                                                    |
| `fix:check`               | The lockfile check and `prettier --check`; fails if a fixer would change a file                                                                                                                                                                                                                                         |
| `lint`                    | The project's own guardrails: `guardrail-integrity` (the pinned Node and pnpm, no comment that turns a check off, the preset's settings only and, outside CI, that git runs `.githooks/pre-commit`), the pinned tools, that `pnpm-lock.yaml`'s local links lead to their packages from the main worktree, and `coupled` |
| `analyze`                 | tsc, ESLint, dependency-cruiser, knip and `pnpm audit`                                                                                                                                                                                                                                                                  |
| `test:unit`               | vitest, every test but those in `*.integration.test.ts`                                                                                                                                                                                                                                                                 |
| `test:all` (alias `test`) | vitest, every test                                                                                                                                                                                                                                                                                                      |
| `pre-commit`              | Refuses unless everything is staged, then `fix`, `lint`, `analyze`, `test:unit`, in that order, then `git add -A`                                                                                                                                                                                                       |
| `check`                   | `fix:check`, `lint`, `analyze`, `test:all`; for CI, and changes nothing                                                                                                                                                                                                                                                 |

Each task in `Taskfile.yml` runs the one of the same name in `Taskfile.project.yml`, so the preset gets the checks it
gives every project.

## Layout

- What `lint` requires of a project's setup is data in `guardrail-integrity.toml`, not shell in the task, unless its
  format can't hold it, as with the comparison of tool versions. A kind of check it lacks is added, with tests, to
  guardrail-integrity (`~/projects/go/guardrail-integrity`), and committed to that clone's `main`. Until it is stable, `plugin.json` takes it from there, by an absolute path since devbox expands no `$HOME` in a package, and each `devbox.lock` holds the commit; go back to a release tag on GitHub before a project is used on another machine or in remote CI.
- `Taskfile.project.yml`, `plugin.json`, `guardrail-integrity.toml`, `stubs/`, `tsconfig.base.json`, `eslint.js` (with `eslint.d.ts`, its types
  for projects, which read no JavaScript from `node_modules`), `prettier.json`, `prettierignore`,
  `dependency-cruiser.js` and `knip.preset.json` are what projects use. `Taskfile.yml`, `devbox.json` and the root's
  `tsconfig.json`, `eslint.config.js` and `.prettierrc.json`, copies of the stubs, are this repository's own.
- A change to a project-facing file takes effect in every project that links to this clone at once, so run
  `devbox run -- task check` in ts-result-object after one.
- A tool's version changes in `peerDependencies` and `devDependencies` together, and then in every project's
  `devDependencies`, which `lint` asks for.
- It holds no check of its own. A new ESLint rule goes in a package of its own; this preset registers it.

It isn't in the worktree pool yet: `pnpm-lock.yaml` links ts-ianf-strict-baseline two directories up
(`link:../../ts-ianf-strict-baseline`), which a pool worktree can't reach. It joins once the baseline's rules are
published.

## Depends on a repository being phased out

ts-ianf-strict-baseline is being phased out, and this preset is what replaces it, but the preset still takes its custom ESLint rules from the baseline's `./plugin` export, linked by absolute path. Before the baseline goes, move those rules into this preset or a package of their own, and drop the link. Until then, the baseline's clone must stay at `~/projects/typescript/ts-ianf-strict-baseline`.
