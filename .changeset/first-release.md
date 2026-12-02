---
"matt-story": major
---

First release. matt-story now installs as a plugin pinned to a release tag, in Claude Code (`claude plugin marketplace add 'stevenk1/matt-story#v1.0.0'`, then `claude plugin install matt-story@matt-story`) and in Grok Build (`grok plugin install stevenk1/matt-story@v1.0.0 --trust`). `/story` now finds Matt's plugin through the install record (`installed_plugins.json`) before it searches the plugin cache, so a stale cached version can't win.
