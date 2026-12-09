// semantic-release configuration (design-only; not executed until CI is enabled
// and NPM_TOKEN / a GitHub remote exist). See CONTRIBUTING.md.
//
// Publishes the `plugin/` sub-directory as the npm package `dsh-git-branch-spec`,
// generates CHANGELOG.md, commits the version bump, and creates a GitHub Release.
module.exports = {
  branches: ['main'],
  plugins: [
    '@semantic-release/commit-analyzer',
    '@semantic-release/release-notes-generator',
    '@semantic-release/changelog',
    ['@semantic-release/npm', { pkgRoot: 'plugin' }],
    ['@semantic-release/git', { assets: ['plugin/package.json', 'CHANGELOG.md'] }],
    '@semantic-release/github',
  ],
};
