# Animation backdrop for glass

I made this piece of stained glass:
![Grid window](readme-src/IMG_20170315_211141.jpg)

It is sized to fit a specific computer monitor approximately 24" diagonally, with the intention of running animation onscreen that is sized and shaped to the pieces of glass and the lead lines that make up the window.

An example video:
[Instagram video](https://www.instagram.com/p/BWbo6g5Dcv_/)

# Installing & running

Requires Node 24 (see `.nvmrc`; run `nvm use`) and [Yarn](https://yarnpkg.com/) 4. Run `corepack enable` once and Corepack will provide the exact Yarn version pinned in `package.json`.

- `yarn install` the first time.
- Run the dev server with `yarn start`, then load [http://localhost:9876/](http://localhost:9876/). It rebuilds and reloads the page whenever a file changes.
- Build for production with `yarn build`. The output goes to `dist/`.
- Check code with `yarn lint` (ESLint's recommended rules plus Prettier formatting; the build also runs it).
- Reformat everything with `yarn format`.
- Check formatting without changing files with `yarn format:check`.
- Commit messages follow [Conventional Commits](https://www.conventionalcommits.org/) (details in `CLAUDE.md`). Check the commits on your branch with `yarn lint:commits`; CI checks them on every pull request.

# Testing

- `yarn test` runs the unit tests in `tests/unit/` with [Vitest](https://vitest.dev/). These cover logic that doesn't need a browser, such as the wave sequences and helpers. `yarn test:watch` reruns them on every change.
- `yarn test:e2e` runs the browser tests in `tests/e2e/` with [Playwright](https://playwright.dev/). Run `yarn playwright install chromium` once first to download the browser. Playwright starts the dev server itself, or uses one already running on port 9876.

The browser tests load the page as `/?test`. With `?test` in the URL, the page leaves the animation idle and exposes its modules as `window.grid` (`Shapes`, `Patterns`, `Seq`, `Utils`), so a test can start exactly the pattern it checks. Tests also control the page's clock (`page.clock`), so animation timing is exact instead of waiting in real time.

GitHub Actions (`.github/workflows/ci.yml`) runs install, the commit-message check (on pull requests), lint, the formatting check, the unit tests, the build and the browser tests on every pull request and on pushes to `master`. If the browser tests fail, the Playwright report and traces are saved with the run.

Dependabot (`.github/dependabot.yml`) opens update PRs monthly. Minor and patch updates are grouped into one PR for dependencies and one for dev dependencies, and each major update gets its own PR. GitHub Actions updates are also grouped. `master` only accepts pull requests whose CI run has passed.

# License

[MIT](LICENSE)
