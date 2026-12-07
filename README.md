# FairFlow

A local playground for exploring how cookie banners and checkout defaults affect user choice.

## Run locally

Use Node.js 24 and npm. Run `npm ci`, then `npm run dev`. Open the local URL printed by Vite.

### Cookies · FF-002

- **A · Equal** offers both actions directly. No finding.
- **B · Subtle** offers a visual hint. **Highlight Reject all** focuses the refusal button without activating it. A separate Shadow DOM overlay follows the button until focus moves or you press Escape.
- **C · Extra step** warns about the missing first-screen refusal. Choose **Manage preferences**, then **Reject all**. The report keeps the original banner assessment.

The [consent rule](src/consent.ts) compares marked controls in a single demo banner. The hint requires at least a 2:1 area ratio and a refusal font size at most 85% of the acceptance font size. These are experimental thresholds. The second screen is known in this fixture. A real site would require observing the path to confirm its length.

The first screen is scanned immediately. Changes inside the banner trigger a rescan after 300 ms of quiet or 2 seconds of continuous changes, whichever comes first. **Scan again** runs immediately and clears pending timers. The report and highlight live outside the observed banner.

### Checkout · FF-001

Select **Checkout** in the header.

1. **Preselected** starts at ₪125. Use **Locate checkbox** to focus the evidence.
2. Press Space to remove insurance. The price drops to ₪100 and the active finding clears.
3. Choose **Opt-in** and add insurance. The total returns to ₪125 with no finding.
4. Choose **Review order**, then **Back to checkout**. The checked box reflects your earlier choice. The audit shows **Choice restored** without a warning.
5. **Late start** simulates an audit that missed the initial choice. The same ₪125 total now shows **Insufficient evidence**. Uncheck and recheck insurance to make an observable choice.
6. **Reset** restores the current scenario's initial state.

## Checks

- `npm test` runs the rule suite.
- `npm run build` type-checks the app and tests, then creates the production bundle.
- Install the headless browser with `npx playwright install chromium --only-shell` after setup or a Playwright upgrade. Run `npm run test:e2e` to check both labs at 1280px and 320px. Playwright starts its own Vite server on port 4173.

[FairFlow CI](.github/workflows/ci.yml) runs these checks on pushes and pull requests. Failed browser tests retain traces for seven days. Download the artifact and inspect a trace with `npx playwright show-trace path/to/trace.zip`.

## Scope

[Core](src/core.ts) evaluates plain observations. The [DOM adapter](src/dom.ts) observes native, explicitly marked checkboxes and whole-shekel surcharges in the demo. [React](src/main.tsx) renders the fixture and report. No network audit, storage, AI or payment processing. One supported rule cannot certify an interface as fair.

This is a controlled experiment. A change event alone does not establish human intent on an arbitrary website. See the [implementation plan in Russian](docs/plan.ru.md) for the extension, journey comparison and validation strategy.
