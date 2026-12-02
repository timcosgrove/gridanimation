// Checks commit messages against Conventional Commits (see CLAUDE.md).
module.exports = {
  extends: ['@commitlint/config-conventional'],
  // Dependabot's commit bodies quote release notes with long lines, which the
  // preset's 100-character body limit would reject. Its headers are still
  // conventional (see .github/dependabot.yml).
  ignores: [(message) => message.includes('Signed-off-by: dependabot[bot]')],
};
