# Animation backdrop for glass

I made this piece of stained glass:
![Grid window](readme-src/IMG_20170315_211141.jpg)

It is sized to fit a specific computer monitor approximately 24" diagonally, with the intention of running animation onscreen that is sized and shaped to the pieces of glass and the lead lines that make up the window.

An example video:
[Instagram video](https://www.instagram.com/p/BWbo6g5Dcv_/)

# Installing & running

Requires Node 24 (see `.nvmrc`; run `nvm use`) and [Yarn](https://yarnpkg.com/) 4. Run `corepack enable` once and Corepack will provide the exact Yarn version pinned in `package.json`.

- `yarn install` the first time.
- Build with `yarn run build`. You should do this at least once.
- Run server with `yarn run start` then load [http://localhost:9876/](http://localhost:9876/).
- Check code with `yarn run lint` (ESLint's recommended rules plus Prettier formatting; the build also runs it).
- Reformat everything with `yarn run format`.
- Check formatting without changing files with `yarn run format:check`.

GitHub Actions (`.github/workflows/ci.yml`) runs install, lint, the formatting check and the build on every pull request and on pushes to `master`.
