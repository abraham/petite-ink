# Petite Ink

Compare micro, minimalist, classless, and semantic CSS frameworks side by side.

- **Features:** approaches, transfer sizes, and features detected from each framework's published stylesheet.
- **Components:** the same HTML rendered by every selected framework, each isolated in its own Shadow DOM or iframe sandbox.
- **Site styling:** restyle the site itself with any of the frameworks.

## Development

Requires Node 26 (see `package.json`). Scripts run as TypeScript directly through Node's type stripping.

```sh
npm ci
npm start           # build framework stylesheets and start the dev server
npm run build       # production build in dist/
npm run typecheck
npm run format:check
npm test            # unit tests
npm run test:e2e    # Playwright tests (Chromium and WebKit)
npm run validate    # check framework data against the installed packages
```

Framework sizes, versions, and features are generated from `node_modules` into `src/data/generated-metrics.json`. After updating a framework package, run `node scripts/build-frameworks.ts` and commit the result; CI runs it with `--check` to catch drift. Release dates come from the npm registry (or the GitHub commit for tarball installs), so the build fetches them only when an installed version changes and otherwise reuses the committed date.

Dependabot checks npm dependencies and GitHub Actions weekly. When an Actions update changes a workflow reference, run `gh actions-lock` and commit the updated lockfile.

## License

[MIT](LICENSE)
