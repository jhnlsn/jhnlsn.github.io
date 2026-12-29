# Contributing

Open a PR against `master` with a conventional title such as `fix(site): handle missing quotes`. Use a draft to hold work in progress. Ready, same-repository PRs from the verified owner are enrolled in squash auto-merge. Other authors, including Dependabot, need a manual merge after checks pass.

## Local checks

Use Node.js 26 LTS and npm from the repository root. The site has no npm runtime dependencies.

```sh
npm --prefix _checks ci --ignore-scripts
npm --prefix _checks run lint
npm --prefix _checks test
npm --prefix _checks audit --include=dev --audit-level=low
```

For workflow edits, run `actionlint`. To preview the site, run `python3 -m http.server 8000 --bind 127.0.0.1` and open <http://127.0.0.1:8000/>. The live page retrieves Coinbase's BTC/USD spot price every minute. Tests use offline responses.

CI tests the GitHub Pages build, checks dependencies, runs CodeQL on JavaScript and workflows, and scans history with Gitleaks. GitHub Pages publishes from the root of `master`.
