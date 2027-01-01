# Architecture

**The money and the rules live on Stellar. The page shows and helps, but does not decide.** If the page is down, the contract still gives everyone what is theirs.

The page talks straight to Stellar. The server code has [three functions](#the-server). One lists the open spot for agents and takes their x402 payments. It verifies and settles each payment itself and pays its network fee, but the contract decides where the money goes. The other two run Inspire and its optional pictures.

```mermaid
flowchart TB
    Buyer["Buyer · web app"] -->|Deposit or confirm pickup| N
    Agent["Agent"] -->|x402| API["Payment endpoint"]
    API --> G["Gate · locate order mailbox"]
    G --> M["Mailbox · fund one spot"]
    M --> N["NESTRA · hold deposits and price funded units"]
    Agent -->|Signed budget| P["Permit · check spending limit"]
    P --> G
    D["Demo · set up order"] --> T["Person · simulated buyer"]
    T --> N
    N -->|Settlement| S["Supplier, workshop and platform"]
    N -->|Refund| R["Buyer"]
```

The diagram shows the purchase paths. A buyer can confirm pickup, and the contract also covers missed deadlines and disputes. [Settlement and refund rules](contract.md).

| Folder | What is inside |
|---|---|
| [`contracts/nestra`](../contracts/nestra) | The group order. It holds the deposits until the pickup |
| [`contracts/gate`](../contracts/gate), [`mailbox`](../contracts/mailbox), [`permit`](../contracts/permit) | Orders paid by AI agents and a person's limit for theirs |
| [`contracts/demo`](../contracts/demo) and [`person`](../contracts/person) | Prepare a group order for each visitor and play the other people |
| [`contracts/build.sh`](../contracts/build.sh), [`mutants.txt`](../contracts/mutants.txt), [`rust-toolchain.toml`](../contracts/rust-toolchain.toml) | The build of the six contracts, the rules that are broken on purpose and the pinned Rust version. See the [contracts README](../contracts/README.md) |
| [`deployments`](../deployments) | `testnet.json`: the addresses and the hashes of the deployed contracts. The page and the scripts read it. `build.json`: the records to rebuild the same six files |
| [`web/src`](../web/src) | The page. Its folders are [below](#the-page) |
| [`web/server`](../web/server) | The [three server functions](#the-server), for agents, Inspire and its pictures, with their parts and tests |
| [`web/e2e`](../web/e2e) | The demo, tested in a real browser |
| [`web/public`](../web/public) | Fonts, icons, the pictures of materials and ideas, the link preview and the demo video |
| `web/vite.config.ts`, `web/vercel.mjs`, `web/playwright.config.ts` | The dev server, the build for Vercel and the browser test settings. See the [web README](../web/README.md) |
| [`scripts`](../scripts), judge checks | `judge.mjs` and `solvency.mjs` read Testnet, `exact-deposit.mjs` opens two new test orders and `mutants.py` breaks the rules of the contracts one at a time |
| [`scripts`](../scripts), money arithmetic | `prices.py` repeats the published savings, `fees.mjs` and `costs.mjs` read the network fees |
| [`scripts`](../scripts), deployment | `deploy.sh` builds the six contracts, tests the compiled `demo`, `gate` and `permit`, deploys `nestra`, `gate`, `permit` and `demo`, uploads the code of `mailbox` and `person`, and writes the deployment record |
| [`scripts`](../scripts), pictures and previews | `idea_pictures.py` and `material_samples.py` render the pictures of ideas and materials, `preview.html` is the page behind the link preview |
| [`scripts`](../scripts), other entries | `unique.mjs` searches the public list of entries of the hackathon for the same subject. What each script needs and printed is in the [scripts README](../scripts/README.md) |
| [`docs`](README.md) | Every document, with the question it answers. `docs/audits` has our reviews, `docs/images` and `docs/brand` the pictures and the logo |
| [`.github/workflows`](../.github/workflows) | `ci.yml` on every pull request and every push to main, `verify-contracts.yml` compares the build with Testnet, `published-site.yml` buys on the published site, `deep-checks.yml` breaks the rules of the contracts one at a time and `attest-contracts.yml` attests separate contract builds |
| Root | `README.md`, [`AGENTS.md`](../AGENTS.md) with the short instructions, [`CONTRIBUTING.md`](../CONTRIBUTING.md), [`SECURITY.md`](../SECURITY.md), [`THIRD_PARTY.md`](../THIRD_PARTY.md), `LICENSE`, `vercel.json` and `.nvmrc` with the Node version |

There is no database. Open purchases, open spots and balances are read from the contract. The browser remembers which purchase belongs to this visit, and [a new phone can find it](#accounts).

## Who decides what

| Question | Page | Contract |
|---|---|---|
| Where each part goes on the unit | **Decides** | Can check a finished plan |
| Final price and who receives what | Shows it | **Decides** |
| Who may confirm the pickup, report a problem or be paid | | **Decides** |
| Deadlines | Shows them | **Enforces them** |

Fitting parts is hard work and checking them is cheap. That is why they are done in different places. After each step, and when it is opened again, the page also compares its own calculations with the contract's. If they differ it shows an error and does not move on.

## The contracts

| Contract | What it does | Holds money |
|---|---|---|
| [`nestra`](../contracts/nestra) | The purchase: price steps, shared units, refunds, complaints and payments. See [The contract](contract.md) | Yes, until the pickup |
| [`gate`](../contracts/gate) | Gives the address of the mailbox of an agent's order, and creates it the first time anyone calls `enter` for that order. The spot is taken only if the money is there | No |
| [`mailbox`](../contracts/mailbox) | Takes one spot with the payment it received, or sends it back. Anyone may call `enter` and `collect`, because they can only take the spot of that order or send money to its refund address. Only the order's owner can call `confirm` and `dispute` | Only on the way |
| [`permit`](../contracts/permit) | A person's limit for their agent, in one shop. It moves the person's USDC to the mailbox of that person's own order, and can do nothing else with it. See [Agents](agents.md#with-a-limit) | No |
| [`demo`](../contracts/demo) | Prepares a purchase for each visitor in one transaction. NESTRA gives it no special rights: to the contract, it is just another shop | Test USDC for visitors |
| [`person`](../contracts/person) | One automatic person of the demo, such as Anna or John | Test USDC |

**Why the demo's people are contracts.** They sign without a secret key. So no server has to protect keys for them, and whoever clones the repository gets a working demo without configuring anything.

None of them can be replaced or upgraded after they are deployed. If one has a mistake, a new one is deployed and open purchases finish in the old one.

## The page

React and TypeScript, built with Vite.

| Folder | What is inside | Talks to the network |
|---|---|---|
| `web/src` | What every screen shares: the purchase in this browser (`store.ts`, `visit.tsx`), the unit of **Cut** (`ownStore.ts`, `useOwn.ts`), one thing at a time (`useRun.ts`, `alone.ts`), the address and the focus | No |
| `web/src/screens` | One file per screen | No |
| `web/src/components` | Pieces used by several screens | No |
| `web/src/layout` | Fitting parts on a unit | No |
| `web/src/purchase` | The rules without a network: prices as integers in the smallest unit of USDC (7 decimal places), the state of a purchase, its history and the link that shares a unit | No |
| `web/src/data` | Materials, the example shops, the ideas we wrote for Inspire and how a request is understood | No |
| `web/src/i18n` | Every text, in Spanish and English | No |
| `web/src/stellar` | Reads, signs and sends | **Only here** |
| `web/server` | The three server functions | Yes |
| `web/e2e` | The demo, tested in a real browser | |

Screens and components call the functions of `web/src/stellar`. No other folder of the page signs or sends.

**Sharing a unit by link.** `Cut.tsx` draws the plan and `OwnSheet.tsx` opens it as a shared unit in the contract. The link carries the purchase number, which pieces are taken and the plan. `Join.tsx` works out the areas again from the plan and `joinProblem` (`purchase/join.ts`) compares them, the prices and the dates with what the contract keeps. Only then does it offer the deposit. Both people then follow the same unit with `useOwn.ts`.

Money is never a floating-point number in the code. It is a `bigint` counted in the smallest unit of USDC.

## Accounts

| Way in | What it is |
|---|---|
| **Fingerprint or face** | A smart account by OpenZeppelin, opened with [Smart Account Kit](https://github.com/stellar/smart-account-kit). In the demo, one touch makes the deposit and another confirms the pickup |
| **Try it without an account** | A test key made in the browser, for trying the demo |
| **A wallet you already have** | Varial (Freighter), xBull or Albedo, through [Stellar Wallets Kit](https://github.com/Creit-Tech/Stellar-Wallets-Kit), on the last spot and fixed-price screens. The wallet's own account sends the steps only the buyer can take: setting up the order, the deposit, and confirming the pickup or reporting a problem. The page keeps its public address and which wallet it is. For a fixed-price deposit it also keeps the order number and its deadline (`web/src/stellar/asWallet.ts`, `web/src/stellar/wallet.ts`) |

**Finding the account from another phone** (`web/src/stellar/find.ts`). When the passkey is a synced one, Google or Apple copy it to the person's other devices. A passkey that stays on one device, such as a hardware key, is not copied, and losing that device loses the account. Either way, a passkey does not say which account it opens. The usual answer is to ask an indexer, one more service to trust. The address of the account comes from two things: the passkey and the key that created it. So we write the public half of that key in the passkey's own record. On a new phone, one touch brings both. The page works out the address, checks in Stellar's public history how the account was created, and asks the contract for the purchase it is in. Test `W7` does it between two phones.

Closing the purchase, taking money back and the rest of the steps need no approval, because their outcome is fixed: the money can only go to its owner.

The network fee is paid by a test account that the browser creates, with test XLM. A wallet pays the fees of the steps it signs from its own account. On the main network a relayer takes this role, and connecting one is on the roadmap. [Who pays the network today](why-stellar.md#who-pays-the-network).

## The server

Three functions, each with a single file and no state that matters.

| Function | What it does | If it fails |
|---|---|---|
| `/api/agents` | Lists the open spot and acts as its own x402 facilitator. It verifies and settles the payments with a fee account that Friendbot funds, so it runs on testnet only. It also plays the example shop for that order. Each request for the list leaves one line in the log with the time of each phase, and no key, signature or address. See [Agents](agents.md) | The money is in the order's mailbox, and anyone can finish the order |
| `/api/inspire` | Asks Gemini or Groq, whichever key is set, for ideas for that material and that request, and keeps only those whose parts fit | The page shows the ideas we wrote, with a picture of each one finished. The same happens when the AI provider has no room for more questions |
| `/api/picture` | A concept picture of one idea. Off by default | The idea is shown without it |

## What we decided, and what we left out

| Decision | Why | What we left out |
|---|---|---|
| Everyone takes their own refund | One broken account cannot block the rest | Paying everybody back at once |
| No administrator | Nobody can change the rules with money inside | An upgradeable contract |
| The money does not depend on millimeters | Prices and payments use weights and amounts, so the same contract works for units, boxes or rolls. `check_layout` can check a plan in millimeters, and stores nothing | Fitting parts on the network |
| The pictures of Inspire are made beforehand, with [our own script](../scripts/idea_pictures.py) | They cost nothing to show, always match the idea and never depend on an AI | Asking an AI for a picture each time |
| No database for money or rules | Less to break and less to explain | A server of our own |
| One mailbox per agent's order | The order cannot be changed after it is paid | One shared address with a memo in each payment |
| The allowance is for a contract, not for the agent | The agent can only turn it into an order for its user. It cannot send the money anywhere | Allowing the agent directly, or giving it money and trusting it |
| The USDC contract enforces the amount and the date of a limit | Its allowance already does this, and it is not our code | Counting it ourselves |

## Tools

Soroban SDK 30.1.0, Protocol 30, Stellar CLI 30.0.1, React 19, Vite 8, TypeScript 7, Vitest and Playwright. Everything we did not write is listed in [THIRD_PARTY.md](../THIRD_PARTY.md).
