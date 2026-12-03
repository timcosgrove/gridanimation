# Notes for Claude

Setup, scripts and the testing overview are in the README: @README.md

## Commands

- `yarn start`: dev server on http://localhost:9876. `yarn build`: production build to `dist/`.
- `yarn lint`, `yarn format:check`, `yarn test` (Vitest), `yarn test:e2e` (Playwright, Chromium). CI runs all of these plus `yarn lint:commits` on every PR.
- One test file: `yarn vitest run tests/unit/seq.test.js` or `yarn playwright test -g "throb"`.
- Playwright needs `yarn playwright install chromium` once. It starts its own dev server, or reuses one already on port 9876.

## How the code fits together

- `src/images/grid.svg` holds the window: 104 `<path id="shape{col}_{row}">` panes, 13 columns × 8 rows. `index.js` injects it, then `Shapes.initialize()` wraps each path in a `Shape` (`src/js/lib/shape.js`).
- `Seq` (`seq.js`) decides which panes light up and when: waves, lines, all at once. The wave tables in `WAVES` are hand-laid-out maps, one step per line, kept with `// prettier-ignore`.
- Patterns (`patterns.js`) come in two kinds:
  - **Direct** patterns (`basic`, `basicRed`, `throb`) are functions called with `this` as a `Shape`. They animate the pane itself; pass them to `shape.activatePattern()`.
  - **Step lists** are arrays that `shape.setPattern()` plays on a temporary copy of the pane, removed when it finishes. `Seq` handles the `setPattern()` call.
- Loading `/?test` leaves the animation idle and exposes `window.grid` (`Shapes`, `Patterns`, `Seq`, `Utils`). Browser tests drive the page through it and control time with `page.clock`.
- Imports resolve from `src/` (`js/…`, `images/…`, `css/…`) through webpack's `resolve.modules`. Vitest only aliases `js/`, so unit tests can't import modules that import images, such as `patterns.js`; test those in the browser.

## Gotchas

- **svg.js 3 timelines:** `timeline().stop()` only pauses. The next `animate()` resumes it, including `throb`'s endless loop. Use `shape.resetPane()`, which swaps in a fresh `Timeline`.
- **svg.js 3 `clone()`** doesn't add the copy to the page; `setPattern()` inserts it after the pane.
- **Image fills:** svg.js makes a new `<pattern>` for every image fill, so `shape.js` caches one per URL. Keep the cache.
- **The dev server rewrites files:** outside CI, the webpack ESLint plugin auto-fixes lint and Prettier problems in `src/` while `yarn start` runs. Re-read a file before editing it if the server is running.
- **Yarn's age gate:** Yarn refuses versions published less than a day ago ("quarantined"). Use an older version in the range; don't lower `npmMinimalAgeGate`.
- **`resolutions` in `package.json`** forces `node-gyp`'s `tar` to 8.x to clear audit warnings; `node-gyp` never runs here. Remove it once `node-gyp` accepts `tar` 8.
- **Stopping a server:** stop only the process you started. Don't kill whatever holds port 9876 (e.g. `lsof -ti :9876 | xargs kill`), because that also matches browsers connected to it.

## Workflow

- Work on a branch named `chores/<topic>` (or `feat/`, `fix/`), never directly on `master`. `master` only accepts PRs whose `build` check has passed.
- Commit, push, open PRs and merge only when asked. Merge with `gh pr merge <n> --merge`.
- Before deleting a branch, confirm the PR's state is `MERGED`, e.g. `[ "$(gh pr view <n> --json state --jq .state)" = MERGED ]`. Deleting the branch of an open PR closes the PR. GitHub deletes merged branches on its own; only the local branch needs `git branch -d`.

## Don't

- Edit `yarn.lock` by hand, or commit `dist/`, `test-results/` or `playwright-report/`.
- Relax Yarn 4's defaults in `.yarnrc.yml` (install scripts off, no git dependencies, age gate). It should contain only `nodeLinker: node-modules`.
- Change the exact Prettier pin (`3.10.1`) without reformatting and committing the result in the same PR.

## Commit messages

Follow [Conventional Commits 1.0.0](https://www.conventionalcommits.org/en/v1.0.0/). CI checks every commit in a pull request with commitlint (`commitlint.config.js`), and a PR can't merge until it passes.

```
<type>(<optional scope>): <description>

<optional body>

<optional footers>
```

- **Types:** `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, `revert`.
- **Description:** imperative mood ("add", not "added"), starting lower case, no trailing period. Keep the whole header within 72 characters; commitlint rejects anything over 100.
- **Body:** explain what changed and why, wrapped at 72 characters.
- **Breaking changes:** add `!` after the type or scope, and a `BREAKING CHANGE:` footer.
- **Footers** such as `Co-Authored-By:` go after a blank line at the end.
- **PR titles** use the same format.

Check commits on the current branch before pushing with `yarn lint:commits`.
