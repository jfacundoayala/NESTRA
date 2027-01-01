# web

The NESTRA page and its three server functions. React 19 and TypeScript, built with Vite. Use Node 24 ([`.nvmrc`](../.nvmrc)). The contracts it talks to are in [`contracts`](../contracts/README.md), and the design is in [Architecture](../docs/architecture.md#the-page).

## Try browser wallet discovery

On Stellar Testnet, open the last spot or the fixed-price order and choose **Enter with your Stellar wallet**. The trial account works independently. Only opening the picker starts [SEP-60 discovery](https://github.com/stellar/stellar-protocol/blob/master/ecosystem/sep-0060.md). The three existing Stellar Wallets Kit options remain available even if nothing announces itself.

A name and domain are self-reported. NESTRA displays them as text and asks for an address only after selection. It uses the [SEP-43 interface](https://github.com/stellar/stellar-protocol/blob/master/ecosystem/sep-0043.md) to check the network and request a signature with `submit: false`. NESTRA checks the returned signer and transaction before submission. After a reload, select the same account again to sign a pending purchase. Provider objects and discovery IDs stay in memory.

Run `npm test -- src/stellar/discovery.test.ts` from this directory. These tests use simulated announcements and responses. They require no extension, credentials or network funds.

## Where things are

| Path | What is inside |
|---|---|
| `src` | What every screen shares: the purchase kept in this browser (`store.ts`, `visit.tsx`), the unit of Cut (`ownStore.ts`, `useOwn.ts`), the address and the focus |
| `src/screens` | One file per screen: Cut, Bulk, Explore, Inspire, the last spot, the fixed price, the receipt, the agent and the rest |
| `src/components` | Pieces used by several screens |
| `src/layout` | Fitting parts on a unit and counting saw passes |
| `src/purchase` | The rules without a network: prices as integers in the smallest unit of USDC, the state of a purchase, its history and the link that shares a unit |
| `src/data` | Materials, the example shops, the ideas written for Inspire and how a request is understood |
| `src/i18n` | Every visible text in Spanish and English (`texts.ts` and `parts/`) |
| `src/stellar` | Reads, signs and sends. No other folder of the page talks to Stellar |
| `src/styles` | One style sheet per area. `src/styles.css` holds the shared colors and type |
| `server` | `agents.ts`, `inspire.ts` and `picture.ts`, served as `/api/agents`, `/api/inspire` and `/api/picture`. The other files are their parts |
| `e2e` | Browser tests with Playwright. `emily`, `screens` and `shared-quote` run as a simulation. `chain`, `agent` and `trouble` need a deployment and send real transactions. `exact-wallet` does too, on Testnet only. `exact` and `waits` have tests of both kinds, and the ones that need Stellar are skipped in a simulation |
| `public` | Fonts, icons, the link preview, the pictures of materials (`materials`) and of finished ideas (`ideas`, `photos`), and the demo video |
| `vite.config.ts`, `vercel.mjs`, `playwright.config.ts` | The dev server with `/api`, the build for Vercel and the browser test settings |

## Environment variables

All of them are optional, and the repository holds no value for any of them. The demo needs no keys.

| Name | Read by | For |
|---|---|---|
| `VITE_NETWORK` | Page, build, browser tests | `testnet` by default. `none` is a simulation. `local` uses your own network, see [Testing](../docs/testing.md#your-own-contracts-on-a-local-network) |
| `VITE_OPEN_MINUTES` | Page, browser tests | One fixed closing time for a unit opened in Cut, in minutes |
| `GEMINI_API_KEY`, `GROQ_API_KEY` | `server` | Ideas made by AI in Inspire. Without a key the page shows the ideas we wrote |
| `INSPIRE_PROVIDER`, `INSPIRE_MODEL`, `INSPIRE_GROQ_MODEL`, `INSPIRE_PICTURE_MODEL`, `INSPIRE_PICTURES` | `server` | Which provider and models Inspire uses, and whether AI pictures are allowed |
| `SITE_URL`, `VERCEL_PROJECT_PRODUCTION_URL` | Build | The address written in link previews. Vercel sets the second one |
| `PORT`, `SITE`, `BROWSER`, `CI` | Browser tests | The local port (4180 by default), a site that is already running, `webkit` for Safari's engine, and Playwright's own Chromium in place of the installed Edge |

[Publishing](../docs/publishing.md#the-site) says what the ones used on the published site change.

## Run it

```sh
npm ci
npm run dev                       # on Stellar Testnet, with the contracts in ../deployments/testnet.json
VITE_NETWORK=none npm run dev     # a simulation that needs no network
```

Open the address it prints. Adding `?simulation` to that address also opens the simulation. On Testnet every amount is test USDC.

## Test it

```sh
npm test                                              # unit tests of src and server (Vitest)
npm run build                                         # types, then the production build
npx playwright install chromium                       # the first time, for CI=1
CI=1 VITE_NETWORK=none npm run e2e                    # the simulated demo in a browser
CI=1 VITE_NETWORK=none npm run e2e -- exact.spec.ts   # one file
```

Run `npm test` without `VITE_NETWORK=none`. With `none`, three tests of `src/store.test.ts` fail and `server/agents.mutation.test.ts` does not load, because they need the Testnet deployment record. Without `CI=1` the browser tests use the Edge installed on the computer. The counts, and the tests that send real transactions, are in [Testing](../docs/testing.md).
