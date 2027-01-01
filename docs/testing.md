# Testing

115 contract tests and 1,432 web unit tests pass, and CI runs the whole demo in a browser with real transactions on a Stellar network of its own. This page says how to run them and where each public claim is proved.

The counts on this page are for the current code. [CI](https://github.com/jfacundoayala/nestra/actions/workflows/ci.yml) repeats them on every pull request and every push to main.

## Counts

| Suite | Count | Where it ran |
|---|---:|---|
| `contracts/nestra` | 82 passed, 1 ignored | CI job **Contracts (Rust tests and Clippy)** |
| `contracts/demo` | 8 passed | CI job **Whole demo on a Stellar network of its own**, inside `scripts/deploy.sh local` |
| `contracts/gate` | 9 passed | Same deploy step |
| `contracts/permit` | 16 passed | Same deploy step |
| **Contract tests** | **115 passing, plus 1 ignored** | 82 + 8 + 9 + 16 |
| Web unit tests (`npm test`) | 1,432 passed | CI job **Web (types, tests, build and simulated demo)** |
| Browser demo with no network, Chromium | 149 passed and 51 skipped | Same web job, `VITE_NETWORK=none` |
| Browser demo with no network, WebKit | See the WebKit step of the [latest CI run](https://github.com/jfacundoayala/nestra/actions/workflows/ci.yml) | Same web job, Safari's engine |
| Chain and agent browser tests | 32 passed and 1 skipped | CI job **Whole demo on a Stellar network of its own** |
| Wallet journeys with a stand-in signer | 2 passed | By hand on testnet: `CI=1 VITE_NETWORK=testnet npx playwright test chain -g "wallet"` in `web` |
| Purchase with a real Varial wallet | Completed on January 1, 2027 | [Deposit](https://stellar.expert/explorer/testnet/tx/2f6b0209f36435444d86d45be8285d97061f6df3bc624bf7ac78ff1b3f24dc52), [close](https://stellar.expert/explorer/testnet/tx/79e61d2aae6ffe0d10af5568f2e2a86262e571923f2de0c3e006d52a35bdfb41), [5.32 back](https://stellar.expert/explorer/testnet/tx/149a3e7f9f73e4636eda29ea2871b24a795e42d243bc3001478fcbeafb1f1c55) and [pickup](https://stellar.expert/explorer/testnet/tx/63110a965e6f8ccdc7ad06a00203b8dfb61cb1c7fa5ce9e8db119d0fe706c21c) on Stellar Testnet |
| Lost answers, slow network and long waits | 14 passed | By hand on testnet, because they cut the network on purpose. `trouble.spec.ts` and four tests of `waits.spec.ts` |

`mailbox` and `person` are tested through the contracts that use them. The tests of `gate` and `permit` run the compiled `mailbox` and the tests of `demo` run the compiled `person`. Clippy checks both. The published-site workflow is separate: [Published site](https://github.com/jfacundoayala/nestra/actions/workflows/published-site.yml). It makes real purchases on testnet against the published site every Monday and when we publish. On December 25, 2026 it had 25 tests and [all of them passed](https://github.com/jfacundoayala/nestra/actions/runs/51844157707).

## Commands

```sh
sh contracts/build.sh                             # Rust 1.99.1, wasm32v1-none and Stellar CLI 30.0.1
(cd contracts/nestra && cargo test --locked)      # 82 pass
(cd contracts/demo && cargo test --locked)        # 8 pass
(cd contracts/gate && cargo test --locked)        # 9 pass
(cd contracts/permit && cargo test --locked)      # 16 pass
(cd web && npm test)                              # 1432 pass
(cd web && npx playwright install chromium)       # the first time
(cd web && CI=1 VITE_NETWORK=none npm run e2e)    # 149 pass, the demo in a browser with no network
```

Published site, real purchases on testnet:

```sh
cd web && CI=1 SITE=https://nestramarket.vercel.app VITE_NETWORK=testnet npx playwright test chain agent
```

## Your own contracts on a local network

You need Docker, Rust 1.99.1 with the `wasm32v1-none` target and the Stellar CLI 30.0.1.

```sh
docker run -d --name nestra-local -p 8000:8000 -e NETWORK_PASSPHRASE='Test SDF Network ; September 2015' stellar/quickstart@sha256:ba6e77efbf5fff3496a3498d27ac0008a0bba62b8d6de49c7d9a2b0cc7a669e5 --local --enable core,rpc,lab,horizon,friendbot
sh scripts/deploy.sh local
cd web && npm ci && VITE_NETWORK=local npm run dev
```

Wait about a minute until the network answers. On Windows use Git Bash. If the build says "os error 3", run `export CARGO_TARGET_DIR=C:/t/nestra`.

## The same code as on testnet

`contracts/build.sh` produces the same files that are on testnet. You can [compare the hashes](transactions.md#the-code-here-is-the-code-on-stellar). GitHub does that comparison in the [verification run 51842942854](https://github.com/jfacundoayala/nestra/actions/runs/51842942854).

On every pull request and every push to main [CI](https://github.com/jfacundoayala/nestra/actions/workflows/ci.yml) starts a Stellar network of its own, deploys the contracts and runs the whole demo in a browser with real transactions. It repeats the demo with no network in Safari's engine. With only Node 24 you can run `cd web && npm ci && npm test`.

## Claims and the tests that prove them

| We say | You can check |
|---|---|
| The last spot can lower the price for everyone. In the demo it does, 43.68 → 40.56 per unit | [`the_last_place_completes_the_sheet_and_lowers_everyones_price`](https://github.com/jfacundoayala/nestra/blob/2ee64066d3eed6ad43cc60bc37c0d8807ae2093b/contracts/nestra/src/test.rs#L768) |
| One more buyer never raises the price | [`one_more_buyer_never_raises_the_price`](../contracts/nestra/src/test.rs#L1295) makes 150 random purchases and checks the price per unit after every step. |
| No money is lost or left over | [`any_step_in_any_order_1` to `4`](https://github.com/jfacundoayala/nestra/blob/2ee64066d3eed6ad43cc60bc37c0d8807ae2093b/contracts/nestra/src/test/any_order.rs#L135) try random steps by anyone in any order and check the money after each one |
| Someone else's fingerprint cannot move your money and what you sign is what you tapped | Tests [`A16`](https://github.com/jfacundoayala/nestra/blob/2ee64066d3eed6ad43cc60bc37c0d8807ae2093b/web/e2e/chain.spec.ts#L125) and [`W3`](https://github.com/jfacundoayala/nestra/blob/2ee64066d3eed6ad43cc60bc37c0d8807ae2093b/web/e2e/chain.spec.ts#L337) in `web/e2e/chain.spec.ts`. They also try a Stellar RPC server that lies |
| Two tabs, a lost answer or a network that is down does not confuse the page | Tests [`W8`](https://github.com/jfacundoayala/nestra/blob/2ee64066d3eed6ad43cc60bc37c0d8807ae2093b/web/e2e/chain.spec.ts#L258) and [`W9`](https://github.com/jfacundoayala/nestra/blob/2ee64066d3eed6ad43cc60bc37c0d8807ae2093b/web/e2e/chain.spec.ts#L107) in `web/e2e/chain.spec.ts` |

[All the claims and the proof of each one](claims.md). We also broke 151 rules on purpose and one at a time in the four contracts a purchase uses. The tests caught 149 and another check covers the other two. [Each change and the test that caught it](audits/broken-rules.md). [Our reviews](audits/README.md) say what we found wrong, how we fixed it and what we decided to leave.

## Prices

`python scripts/prices.py` repeats the savings and fee figures published in the README and in [the business model](business-model.md). CI runs it too. Its last print is a labeled extra. It repeats the three board cases with a cut at USDC 1.43, which one seller quoted. No headline figure uses it.

## Independent Testnet checks

The [exact-deposit script](exact-deposit.md) creates a completed order and a second order that returns the full deposit. The [x402 receipts](agents.md#verify-an-x402-purchase) trace our test agent’s payment, reservation, and change. These checks are separate from local unit test totals.
