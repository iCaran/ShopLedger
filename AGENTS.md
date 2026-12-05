# Repository Guidelines

## Project Structure & Module Organization

`server.js` starts the Express app and serves the static UI. Put API handlers in `routes/`, business logic in `lib/`, and browser assets in `public/` (`index.html`, `js/app.js`, and `css/style.css`). Shop settings, coupon rules, and GST slabs live in `config.js`. Persistent sample records are in `data/db.json`; use `lib/store.js` for reads and writes. The architecture diagram is in `docs/architecture.svg`. There is no separate test directory.

## Build, Test, and Development Commands

- `npm install` installs the dependencies declared in `package.json`.
- `npm start` runs `node server.js`; the default port is 3000 and can be overridden with `PORT`.
- `npm test` currently exits with “no test specified”; it does not run tests.
- No build script is defined; the browser assets are served directly.

## Coding Style & Naming Conventions

Follow the existing JavaScript style: two-space indentation, semicolons, CommonJS `require`/`module.exports`, and camelCase function names. Use concise, lower-case `.js` filenames such as `pricing.js` and `orders.js`. No formatter or linter configuration is present, so keep changes consistent with nearby code.

## Testing Guidelines

There is currently no test framework or coverage requirement. Do not treat `npm test` as verification. For billing changes, manually trace the affected route and calculation path; when adding a test framework, document its command and conventions here.

## Billing, Data, and Configuration

Checkout calculations use `lib/pricing.js`, `lib/coupons.js`, and `lib/tax.js`; invoice figures are calculated separately in `lib/invoice.js`. Review both paths and `lib/reports.js` reconciliation when changing totals or GST. Avoid unrelated edits to `data/db.json`. Do not add real credentials to source or documentation; `config.js` currently contains an admin key.

## Commits and Pull Requests

This checkout has no Git history to establish a commit convention. Use a short imperative subject, for example, “Correct invoice GST calculation.” Pull requests should describe the behavior changed, list verification performed, note data/configuration impacts, and include screenshots for visible UI changes.
