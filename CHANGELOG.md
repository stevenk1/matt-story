# matt-story

## 1.0.0

### Major Changes

- [`1e906ac`](https://github.com/stevenk1/matt-story/commit/1e906ac2e34ceee9d28ccd9ff442286a86104f09) Thanks [@stevenk1](https://github.com/stevenk1)! - First release. matt-story now installs as a plugin pinned to a release tag, in Claude Code (`claude plugin marketplace add 'stevenk1/matt-story#v1.0.0'`, then `claude plugin install matt-story@matt-story`) and in Grok Build (`grok plugin install stevenk1/matt-story@v1.0.0 --trust`). `/story` now finds Matt's plugin through the install record (`installed_plugins.json`) before it searches the plugin cache, so a stale cached version can't win.
