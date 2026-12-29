# Working on this site

- GitHub Pages builds the repository root from `master`. Keep the site static, with local scripts and styles. Keep development files out of the published output.
- Keep the quote endpoint and the Content Security Policy in sync. Treat quote data as untrusted and render it with `textContent`.
- Run the checks in [CONTRIBUTING.md](CONTRIBUTING.md). Use fixtures for API tests.
- Pin actions to release SHAs. Keep the auto-merge job checkout-free. Coordinate any required check name changes with the `master` ruleset.
