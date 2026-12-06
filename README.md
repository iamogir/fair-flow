# FairFlow

A local playground for testing how checkout defaults affect buyer choice. The same ₪125 order can include insurance by default or by explicit choice. Only the first case triggers FF-001.

## Run locally

Use Node.js 24 and npm. Run `npm ci`, then `npm run dev`. Open the local URL printed by Vite.

1. **Preselected** starts at ₪125. Use **Locate checkbox** to focus the evidence.
2. Press Space to remove insurance. The price drops to ₪100 and the active finding clears.
3. Choose **Opt-in** and add insurance. The total returns to ₪125 with no finding.
4. Choose **Review order**, then **Back to checkout**. The checked box reflects your earlier choice. The audit shows **Choice restored** without a warning.
5. **Reset** restores the current scenario's initial state.

Run `npm test` for the rule suite and `npm run build` for type checking and a production bundle.

## Scope

[Core](src/core.ts) evaluates plain observations. The [DOM adapter](src/dom.ts) observes native, explicitly marked checkboxes and whole-shekel surcharges in the demo. [React](src/main.tsx) renders the fixture and report. No network audit, storage, AI or payment processing. One supported rule cannot certify an interface as fair.

This is a controlled experiment. A change event alone does not establish human intent on an arbitrary website. See the [implementation plan in Russian](docs/plan.ru.md) for the extension, journey comparison and validation strategy.
