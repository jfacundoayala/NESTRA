# AGENTS.md

Instructions for coding agents, and for judges who want the short version.

## What this is

You need one piece of wood and not the whole board. NESTRA organizes one purchase that several people make together. Each one takes a part of a different size and pays only for that part, and when the last one joins the price can drop for everyone. A Soroban contract holds the test USDC until each person confirms the pickup. If the group or the shop fails, each person can take their deposit back. It runs on Stellar Testnet with test funds, and an independent audit is the next step.

| To check | Open |
|---|---|
| The new rule: a shared board counts as one unit only when every spot is paid | `complete_count`, `demand_at` and `clearing_price` in [`contracts/nestra/src/lib.rs`](contracts/nestra/src/lib.rs) |
| Each claim and the test or transaction that proves it | [`docs/claims.md`](docs/claims.md) |
| Real transactions, failures and refunds included | [`docs/transactions.md`](docs/transactions.md) |
| That the contracts on Stellar are this code | `sh contracts/build.sh`, then compare with the hashes in [`deployments/testnet.json`](deployments/testnet.json) |
| What runs on Stellar, what the demo simulates and the known limits | [`docs/technical-overview.md`](docs/technical-overview.md#what-is-real-and-what-is-not) |
| What our reviews found, what we fixed and what we decided to leave | [`docs/audits/reviews.md`](docs/audits/reviews.md) |

## Check it in seconds

```sh
node scripts/judge.mjs
```

Needs Node 22 or newer and internet. Nothing to install and no keys. It compares the six contracts on Stellar with the recorded hashes, reads a finished order and tries ten things the contract must refuse. It signs and sends nothing. Exit code 0 means that all is well, 1 that something failed and 2 that a server did not answer, so run it again.

## Run it

```sh
cd web && npm ci && npm run dev
```

Open the address it prints. It uses the contracts already deployed on Stellar Testnet, and needs Node 24 and an internet connection. The demo needs no keys. These names are optional and have no secret values in the repository: `VITE_NETWORK` (`testnet` by default, `none` for a simulation), `VITE_OPEN_MINUTES`, `GEMINI_API_KEY`, `GROQ_API_KEY`, `INSPIRE_PROVIDER`, `INSPIRE_MODEL`, `INSPIRE_GROQ_MODEL`, `INSPIRE_PICTURE_MODEL`, `INSPIRE_PICTURES` and `SITE_URL`. Add `?simulation` to the address, or start it with `VITE_NETWORK=none`, for a simulation that needs no network.

## Verify a fixed-price order

Open `/?lang=en#/exact` on the running site. Deposit 14.6848 test USDC, keep the tab open through settlement and confirm pickup. Check that all five positions are paid with zero change. See [the receipts and full refund test](docs/exact-deposit.md). To check the interface without sending transactions, run `CI=1 VITE_NETWORK=none npm run e2e -- exact.spec.ts` in `web`.

## Test it

```sh
sh contracts/build.sh                                  # needs Rust 1.99.1, wasm32v1-none and Stellar CLI 30.0.1
(cd contracts/nestra && cargo test --locked)
(cd contracts/demo && cargo test --locked)
(cd contracts/gate && cargo test --locked)
(cd contracts/permit && cargo test --locked)
python scripts/prices.py                               # the savings we publish
(cd web && npm test && npx playwright install chromium && CI=1 VITE_NETWORK=none npm run e2e)
```

`CI=1` uses Playwright's own Chromium. Without it, the tests use the Edge installed on the computer.

On Windows, use Git Bash and a short `CARGO_TARGET_DIR`, such as `C:/t/nestra`.

## Where things are

`contracts/nestra` holds the money. `web/src/stellar` is the only folder of the page that talks to Stellar. `web/server` has the functions for agents and Inspire. The rules behind test names such as `W3` are in [`docs/rules.md`](docs/rules.md).

## When changing it

- Money is an integer in the smallest unit of USDC (7 decimal places): `i128` in the contract, `bigint` in the page. What a buyer pays rounds up. The fee is a subtraction, so the parts always add up.
- Save the state before transferring.
- Every deposit needs a deadline and a way out. New code that holds money comes with a test of its way out.
- To trust a test, break the rule on purpose and see it fail.
- Build contracts with `stellar contract build`. A plain `cargo build` for Wasm fails.
- Every visible text exists in Spanish and English, in `web/src/i18n/texts.ts`. Use plain words, and name Stellar, the contract or x402 only where the reader can check something there.
- Testnet only. No keys in the repository, not even test ones.
