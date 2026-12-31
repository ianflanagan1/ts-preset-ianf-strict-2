# @ianflanagan1/ts-preset-ianf-strict-2

The tools, settings and tasks that TypeScript projects on the ianf-strict-2 setup share. It replaces
ts-ianf-strict-baseline.

## What it is

A preset: it names and pins the tools a project checks with, holds their settings, and gives every project the same
tasks. It holds no check of its own: the custom ESLint rules, such as `no-unused-result`, come from
ts-ianf-strict-baseline's `./plugin` export, until they move to packages of their own.

ts-ianf-strict-baseline told each module's role by its directory (`src/core/`, `src/adapters/driving/`) and held each
role to its own rules. A role isn't decided by directory, so this preset keeps only the checks that need no role, and
the role rules wait for a check that tells a declaration's role from its code. See [Tools considered](#tools-considered).

## What a project gets

| File                                                                      | What it holds                                                                                                                                                               | How a project uses it                                                                                            |
| ------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `package.json`                                                            | The exact version of each tool the tasks run, as `peerDependencies`                                                                                                         | The project lists the preset and each of those tools, at exactly those versions, in its `devDependencies`        |
| `plugin.json`                                                             | The devbox packages: Node, pnpm, go-task, coupled and guardrail-integrity                                                                                                   | `"include": ["path:$HOME/projects/typescript/presets/ts-preset-ianf-strict-2/plugin.json"]` in its `devbox.json` |
| `Taskfile.project.yml`                                                    | `setup`, `pre-commit`, `check`, `fix`, `fix:check`, `lint`, `analyze`, `test:unit` and `test:all` (alias `test`), each run in the project's directory                       | Each task in its `Taskfile.yml` runs `task -t <preset>/Taskfile.project.yml <task>`                              |
| `stubs/tsconfig.json`, `stubs/eslint.config.js`, `stubs/.prettierrc.json` | The project's settings files, each of which only points at the preset's: `tsconfig.base.json`, `eslint.js` and `prettier.json`. tsc, ESLint, Prettier and editors read them | Copied to the project's root unchanged. `lint` fails on any difference                                           |
| `guardrail-integrity.toml`                                                | What must hold in a project for the preset's checks to apply to it, with the message for each failure                                                                       | `lint` passes it to [guardrail-integrity](https://github.com/ianflanagan1/guardrail-integrity)                   |
| `dependency-cruiser.js`, `knip.preset.json`, `prettierignore`             | The other tools' settings                                                                                                                                                   | The tasks pass them on the command line, so the project has none of its own                                      |

The tools are the project's own `devDependencies` rather than the preset's `dependencies` because the project's code
loads some of them by name: a test imports `vitest`, which must be the same copy as the runner, and tsc reads
`@types/node`. pnpm doesn't hoist a dependency's dependencies, so only the project's own are found. `lint` holds each
to the preset's version, so `pnpm-lock.yaml` pins the same tools in every project, in the main worktree, a pool
worktree and CI.

`lint` also fails on settings a project adds for itself: another config file for Prettier, ESLint, knip,
dependency-cruiser, vitest or vite, an `.npmrc` or `pnpm-workspace.yaml`, or a `prettier`, `eslintConfig`, `knip` or
`pnpm` key in `package.json`. A guardrail changes for every project, here.

| Task                      | Runs                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `fix`                     | Every fixer, fixes applied: `pnpm install` (the lockfile follows `package.json`), ESLint's fixes (keeping only its fixes: a finding neither prints nor fails), then Prettier. Fails only when a tool errors                                                                                                                                                                                                                                                                                     |
| `fix:check`               | `pnpm install --frozen-lockfile`, which fails when the lockfile doesn't match `package.json`, and `prettier --check`. ESLint's fixes aren't checked here, since `analyze` fails on every ESLint finding                                                                                                                                                                                                                                                                                         |
| `lint`                    | `guardrail-integrity`, which checks the pinned Node and pnpm, that no comment turns a check off, the preset's settings only, `/cache/` ignored, and, unless `CI=true`, that git looks for hooks in `.githooks`, which `task setup` sets in each clone; the pinned tools; that each local link in `pnpm-lock.yaml` leads to its package from the main worktree, which `pnpm update` in a pool worktree breaks; and `coupled`, over the whole repository, which the project may be a directory of |
| `analyze`                 | `tsc`, ESLint with `--max-warnings 0`, dependency-cruiser, knip and `pnpm audit`                                                                                                                                                                                                                                                                                                                                                                                                                |
| `test:unit`               | vitest, every test but those in `*.integration.test.ts` (and `.tsx`)                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `test:all` (alias `test`) | vitest, every test, including the integration tests, which need real outside services                                                                                                                                                                                                                                                                                                                                                                                                           |
| `pre-commit`              | `fix`, `lint`, `analyze`, `test:unit`, in that order: the fast local gate a project's git pre-commit hook runs                                                                                                                                                                                                                                                                                                                                                                                  |
| `check`                   | `fix:check`, `lint`, `analyze`, `test:all`: for CI, and changes nothing                                                                                                                                                                                                                                                                                                                                                                                                                         |

tsc, ESLint and Prettier keep their caches under `cache/`, which the project's `.gitignore` must ignore.

## Tools considered

### In use

| Tool                               | How                                                                                                                                                                                                                                                                                                                                                                                            |
| ---------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| tsc                                | `analyze`, incremental. `tsconfig.base.json` is ts-ianf-strict-baseline's strict base, plus `types: ["node"]`, `checkJs` and the files to check, given with `${configDir}` so they resolve in the project                                                                                                                                                                                      |
| ESLint                             | `analyze`, and its fixes in `fix`. typescript-eslint's `strictTypeChecked` and `stylisticTypeChecked`, and the baseline's rules that need no role: exhaustive switches with no default arm, no enums, default or optional parameters, `let` or class inheritance, readonly fields, complexity limits, React hooks and a11y rules for `.tsx`, and bans on module mocks and fake timers in tests |
| `no-unused-result`                 | ts-ianf-strict-baseline's rule, through its `./plugin` export                                                                                                                                                                                                                                                                                                                                  |
| `noInlineConfig`, `ban-ts-comment` | No ESLint comment and no `@ts-` comment turns a check off, not even `@ts-expect-error` with a description                                                                                                                                                                                                                                                                                      |
| Prettier                           | `fix`, and `--check` in `fix:check`                                                                                                                                                                                                                                                                                                                                                            |
| dependency-cruiser                 | `analyze`: `no-circular`, and `no-container`, a ban on dependency-injection containers                                                                                                                                                                                                                                                                                                         |
| knip                               | `analyze`: unused files, exports and dependencies. A hint that a setting is out of date fails too                                                                                                                                                                                                                                                                                              |
| `pnpm audit`                       | `analyze`: fails on a locked dependency with a known vulnerability                                                                                                                                                                                                                                                                                                                             |
| vitest                             | `test:unit` and `test:all`. A test marked `only` fails, and so does a call Node has deprecated. A skipped test passes, and is named                                                                                                                                                                                                                                                            |
| coupled                            | `lint`; pinned in `plugin.json`                                                                                                                                                                                                                                                                                                                                                                |
| guardrail-integrity                | `lint`, with `guardrail-integrity.toml`; pinned in `plugin.json`                                                                                                                                                                                                                                                                                                                               |

### Not adopted yet

| Tool                                                                                                                             | Why                                                                                                                         |
| -------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| The baseline's role rules: `no-effects`, `imports-reach-nothing-impure`, `no-configuration` and `max-lines-per-function` by role | Each tells a role by its directory; a role isn't decided by directory, so they wait for a check that tells it from the code |
| The baseline's dependency-cruiser rules for each role                                                                            | The same                                                                                                                    |
| `ts-ianf-strict-baseline verify`                                                                                                 | Replaced by `lint`, which holds the settings files to the stubs instead of reading the effective config                     |

## Local development

The preset and ts-ianf-strict-baseline aren't on npm yet. A project names each by absolute path with `link:`, such as
`"@ianflanagan1/ts-preset-ianf-strict-2": "link:/Users/ian/projects/typescript/presets/ts-preset-ianf-strict-2"`, so
a change here takes effect in every project at once, and in each pool worktree, which links to the same clone. CI
can't install a project until both are published; then each project moves to a version range.

## Developing

Run `devbox run -- task setup` once after cloning: it turns on the git pre-commit hook in `.githooks/` and installs
the dependencies. Before each commit the hook runs `task pre-commit`, the preset's own tasks run on itself, and adds
the fixers' changes to the commit. Stage everything first (`git add -A`): the hook refuses a commit that leaves
changes unstaged or files untracked. `devbox run -- task check` is CI's version: it changes nothing, and fails where a
fixer would change a file.
