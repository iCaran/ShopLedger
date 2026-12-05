# ShopLedger

ShopLedger is a small Express app for shop billing, inventory, GST reporting, customer credit (Khata), and invoices. It serves a browser interface and stores its sample records in a local JSON file.

## Run locally

There is no live application URL configured in this repository. Run the app locally with Node.js and npm:

```sh
git clone https://github.com/iCaran/ShopLedger.git
cd ShopLedger
npm install
npm start
```

Open [http://localhost:3000](http://localhost:3000). The server uses port `3000` by default; set the `PORT` environment variable to use another port. For example:

```sh
# macOS / Linux
PORT=8080 npm start

# PowerShell
$env:PORT = 8080
npm start
```

The app reads and writes `data/db.json`, so keep a copy of that file if you want to preserve the sample data. There is no separate build step; Express serves the UI from `public/`.

## What’s included

- Point of sale and order history, including order cancellation
- Product and inventory views, coupons, and GST calculations
- Customer Khata balances and settlements
- Dashboard and GST reconciliation reports
- Printable HTML invoices at `/orders/:id/invoice`

## Codex evidence pack

This evidence pack records the Codex-assisted README update for this repository.

| Lifecycle stage | Work recorded | Repository evidence |
| --- | --- | --- |
| Scope | Captured the two requested README outcomes: Codex work evidence and a runnable project path. | User request |
| Inspect | Reviewed repository guidance, dependencies, app startup, configuration, routes, UI entry point, and JSON storage. | [AGENTS.md](AGENTS.md), [package.json](package.json), [server.js](server.js), `routes/`, `lib/store.js`, `public/index.html` |
| Plan | Chose local run instructions because no live app URL is configured in the repository. | `package.json` start script and `config.js` default port |
| Document | Added the project overview, setup steps, feature summary, and this evidence pack. | [README.md](README.md) |
| Verify | Cross-checked the commands against the npm scripts, port configuration, static UI serving, and JSON store. Automated tests were not run for this documentation-only change. | [package.json](package.json), [config.js](config.js), [server.js](server.js), [lib/store.js](lib/store.js) |
| Handoff | Documented the local URL and port override for running the app. | `http://localhost:3000` in the setup steps above |

### Capabilities used

- Repository navigation and instruction review
- Node.js and Express entry-point and route discovery
- Feature mapping across the UI, routes, and business-logic modules
- Markdown authoring and setup-command consistency review

### Models used

- **GPT-6 via Codex** for this README update
- No other model or delegated agent was used for this change
