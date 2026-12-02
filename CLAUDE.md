# Notes for Claude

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
