<p align="center"><img src="docs/images/logo.png" width="78" alt="NESTRA"></p>
<h1 align="center">NESTRA</h1>
<p align="center"><strong>One small piece can lower the price of an entire order.</strong></p>

Small buyers pay more per square meter and can end up with material they do not use. NESTRA lets students, makers and small businesses buy materials together. Each buyer pays for their own piece. When the group qualifies for a volume discount, even buyers who joined earlier can save.

**Mary pays 14.68 instead of 22.00 USDC for the same piece. Two businesses save 6.24 USDC each.** Try it on Stellar Testnet without a wallet.

<p align="center">
  <a href="https://nestramarket.vercel.app/?lang=en#/exact"><img alt="Try the exact deposit" src="https://img.shields.io/badge/Try_the_demo-6A1528?style=for-the-badge"></a>&nbsp;
  <a href="https://youtu.be/WsXlrKguatc"><img alt="Watch the pitch" src="https://img.shields.io/badge/Watch_the_pitch-1B1B1D?style=for-the-badge"></a>
</p>

![NESTRA shows how Mary's 460 × 304 mm piece fits beside Anna's and John's and compares the same cut at 22.00 and 14.68 test USDC](docs/images/shared-order.png)

Built for **Stellar Hacks: Full Orbit** · Stellar Testnet · [Project at a glance](docs/at-a-glance.md)

## Verify NESTRA in 60 seconds

| Open | What to check |
|---|---|
| [Completed order 1673](https://nestramarket.vercel.app/?lang=en#/receipt/1673) | Five test accounts paid 243.36 test USDC. Mary deposited exactly 14.6848 and had no change to claim. |
| [Refund on order 1672](docs/exact-deposit.md#check-the-two-orders) | The group missed its target. Mary recovered the full 14.6848. |
| [Agent payment on order 1670](docs/agents.md#verify-an-x402-purchase) | An x402 payment of 20 USDC funds a spot and 5.3152 returns to the agent. |

<a id="who-it-is-for"></a>

## Solution: one small piece lowers the price

Most payment apps help people split a bill. **NESTRA helps them lower it before they pay.**

Two businesses each need two full units of medium-density fiberboard (MDF), an engineered wood product. Anna, John and Mary share a fifth. Only a fully funded unit counts toward the supplier's volume discount. When Mary takes the last spot, the price per unit drops from 43.68 to 40.56 test USDC.

| Same purchase, in test USDC | Bought separately | Together | Saved |
|---|---:|---:|---:|
| Mary's piece, cut to size | 22.00 | 14.68 | 7.32 |
| Independent maker, two full units | 87.36 | 81.12 | 6.24 |
| Small business, two full units | 87.36 | 81.12 | 6.24 |
| **Three comparable purchases** | **196.72** | **176.92** | **19.80** |

Mary saves **33%** against the same cut, including the buyer fee. The five payments include Anna and John. The table compares the three buyers with a known alternative price. Displayed totals are rounded.

<a id="what-is-new"></a>

## Innovation: what makes NESTRA different

| Question | Splitting a bill | Buying through NESTRA |
|---|---|---|
| When is the price set? | Before people split the total | A funded final piece can unlock a lower price for the group |
| Who fronts the money? | Often one person | Each buyer funds their own spot |
| What happens if the group falls short? | Participants coordinate repayment | Buyers can reclaim deposits from the contract |

The distinctive rule is how the cut plan affects the price. Soroban counts funded units, selects the qualifying price and applies it to earlier buyers too.

<details>
<summary>Contract rule, automated test and comparison with earlier projects</summary>

[Read the rule](contracts/nestra/src/lib.rs#L324-L341) · [See the test](contracts/nestra/src/test.rs#L768) · [Compare prior work](docs/technical-overview.md#what-is-new)

</details>

## Problem and market fit

<a id="why-now-and-why-here"></a>

**Small orders miss the volume price.** A student who needs one piece does not buy enough to reach it. Some shops sell only whole units, so these buyers take more than they need. The rest can end up stored unused or thrown away.

**It happened to Lucía.** For a university project her team bought a whole 0.90 × 2.40 m board of 15 mm eucalyptus. By her recollection, the wood cost about USDC 34.29 and transport about USDC 22.86. Nearly half the board was left over. [Field notes](docs/field-notes.md#lucías-own-purchase)

Our first users are Industrial Design students at the **National University of the Northeast (Universidad Nacional del Nordeste, UNNE)** in Resistencia, Argentina.

- **Price gap.** Smaller formats cost more per square meter in **35 of 43 comparisons (81.4%)**. The median difference across all 43 was **+27.3%**. We matched material and thickness within each shop. Some formats include cutting.
- **Consistency.** In 17 of the 24 shops every smaller format we checked cost more per square meter. In 4 it never did and in 3 it depends on size or thickness.
- **Buyer experience.** All four respondents had bought more material than needed. Only one had completed a shared purchase. Two described difficulty finding or coordinating with another buyer. [Exploratory buyer research](docs/buyer-validation.md)
- **Supplier fit.** In Resistencia, 14 shops across seven material categories told us they could receive one combined order. Five set a minimum size, and three of them sell whole units only, which supports splitting one unit into spots. Four described a possible discount.
- **Local quote.** One supplier quoted USDC 77.70 for a full MDF board. In our layout, eight pieces for three projects use about 91% of it. [Supplier inquiry](docs/supplier-inquiry.md#local-mdf-quote-and-modeled-savings)
- **Buyer research.** Lucía asked six classmates. Three answered in writing. [Research and sources](docs/market-validation.md)

## Business model

Buyers pay 4% on materials and cutting. Each provider pays 4% on its share. The model charges no commission on failed orders. Our listing rule targets at least 4% savings for each buyer after costs. The pricing checks compare each listed example with its outside alternative, which the contract does not see.

**A separate pricing example.** Four buyers each need a 90 × 128.5 cm piece of 5.5 mm MDF. Four pieces use 97.2% of one unit. With two cuts per piece and the buyer fee, the modeled price falls from **12.81 to 7.56 USDC per buyer (41% less)**. Combined savings are **21.03 USDC** and gross platform fees are **2.32 USDC** before taxes and operating costs.

<details>
<summary>Check the assumptions and reproduce the comparison</summary>

A whole unit costs 19.49 USDC. The shared quarter costs 7.56 USDC (61% less than buying the entire unit). The effective cost per m² is 6.53 versus 4.10 USDC for the full unit. Each buyer avoids taking home 3.60 m² of excess material.

Published prices use a [fixed conversion](docs/business-model.md). Figures are calculated before rounding. Pickup travel and currency conversion fees are excluded. This model is separate from the Testnet transaction above. Run `python scripts/prices.py` from the repository root. [Follow the fees and provider payouts](docs/business-model.md#what-nestra-keeps)

</details>

## Working demo: try the product

**[Deposit exactly what Mary owes](https://nestramarket.vercel.app/?lang=en#/exact)**. Tap **Deposit 14.6848 USDC**, keep the tab open for about two minutes and select **Confirm simulated pickup**. Open **View group receipt** to check all five payments.

<details>
<summary>Explore the alternate flow with a maximum deposit and change</summary>

**[Take the last spot as Mary](https://nestramarket.vercel.app/?lang=en#/last-spot)** to see the price drop after others have committed.

1. Press **Try it without an account**, then **Deposit 20.00 USDC**. Open **See how you unlocked the discount** to see what the other two orders gain.
2. Press **See my order**, then **Close the group order**. Press **Get 5.32 USDC back** to claim the difference between Mary's deposit and her cost.
3. Press **Play the shop and say it’s ready**. The money stays in the contract until you press **I picked it up**. Under the heading **Check it on Stellar**, open the link **Payment to shop and workshop**.

![Screens from the demo: Mary chooses a piece, completes the group, and checks her purchase](docs/images/last-spot.png)

</details>

- **[Pricing example](https://nestramarket.vercel.app/?lang=en#/shared-quote).** Compare three individual purchases with one shared order, fees included.
- **[What if something goes wrong?](https://nestramarket.vercel.app/?lang=en#/what-if)** Make a Testnet order fail and claim the deposit back.
- **[Material library](https://nestramarket.vercel.app/?lang=en#/explore).** Post a leftover piece for someone else to pick up. That person contributes 2.00 USDC, all of it to NESTRA.
- **[Cut](https://nestramarket.vercel.app/?lang=en#/cut)**, **[Bulk](https://nestramarket.vercel.app/?lang=en#/bulk)** and **[Buy with your AI agent](https://nestramarket.vercel.app/?lang=en#/agent).**
- **[Inspire](https://nestramarket.vercel.app/?lang=en#/inspire).** See what a leftover piece can become. Ideas from our list and an AI.

[![Explore](docs/images/explore.webp)](https://nestramarket.vercel.app/?lang=en#/explore)

[![Inspire](docs/images/inspire.webp)](https://nestramarket.vercel.app/?lang=en#/inspire)

## Why Stellar

<a id="blockchain-for-the-real-economy"></a>

Buyers can join without trusting a stranger to hold their money. A Soroban contract holds test USDC, checks which units qualify and handles payouts and refunds. NESTRA is built to bring real-economy purchases, paid in USDC, to Stellar, starting in the Argentine northeast.

**Who can move the money.** The contract limits payouts to named recipients. In disputes, the arbiter can approve payment or refund the buyer. [Who can do what](docs/security.md#who-can-do-what-with-the-money)

<a id="built-with-stellars-2026-stack"></a>

### Built for Full Orbit

Our x402 `exact` payment settles to an order mailbox during the request. The deposit buys a spot in a shared order. When a person owns the order, only that person can confirm pickup. Payment can also follow the contract’s review deadline. No AI decides who receives the funds. NESTRA builds on earlier group discounts, agent escrow and spending caps. Our contribution is linking funded pieces to the price for the entire group.

<details>
<summary>Implementation and tests for each feature</summary>

| Implementation | What to verify |
|---|---|
| Shared purchases in Rust and Soroban | [Exact deposits and refunds](docs/exact-deposit.md) and [the funding rule](contracts/nestra/src/lib.rs#L286-L288) |
| Stellar standards | [SEP-1](https://nestramarket.vercel.app/.well-known/stellar.toml), SEP-41 tokens, [SEP-43 and SEP-60 wallets](web/README.md), [SEP-58 build records](contracts/README.md#reproduce-the-six-builds), [SEP-55 candidate provenance](https://github.com/jfacundoayala/nestra/actions/runs/53138295397), [SEP-38 prices](docs/roadmap.md) |
| x402 and delegated spending | An agent can fund a spot through an order mailbox. A separate permit flow enforces a signed budget. [Check both paths](docs/agents.md) |
| Passkeys and smart accounts | [Account setup and signing](docs/test-guide.md) with Smart Account Kit and OpenZeppelin |
| Material planning | [Cut and shared orders](docs/test-guide.md) and [Inspire](docs/product/inspire.md) |

</details>

<details>
<summary>Stellar protocols, signing and spending limits</summary>

Three pieces that went live in 2026. Testnet and Mainnet now run Protocol 30.

| Piece | How NESTRA uses it | See it |
|---|---|---|
| [x402 on Stellar](https://developers.stellar.org/docs/build/agentic-payments/x402) | Our test agent, built with the stock x402 client, pays its deposit over HTTP with no network fee. Our server is the facilitator, on Testnet only. Capped at 15 USDC per payment, the client refused a 20 USDC deposit before any transaction | [Order 1670](docs/agents.md#verify-an-x402-purchase) · [the cap](docs/agents.md#check-the-spending-cap) |
| [Protocol 26](https://developers.stellar.org/docs/tokens/stellar-asset-contract#creating-trustlines-from-a-contract): a contract can create a trustline | A new test account receives USDC and gets its order ready in one transaction | [Transaction](https://stellar.expert/explorer/testnet/tx/1f62bc08cfdbb8327d584872140490164d7b9cd8307bf71853528ae735e2707a) |
| [Protocol 27](https://developers.stellar.org/docs/build/guides/transactions/signing-soroban-invocations#auth-entry-structure): address-bound credentials ([CAP-71](https://github.com/stellar/stellar-protocol/blob/master/core/cap-0071.md)) | Each fingerprint approval also signs its account's address, which the page checks first | [`guard.ts`](web/src/stellar/guard.ts) |

Also from Stellar:

- **Passkeys.** Stellar contracts can check a passkey signature (secp256r1, since Protocol 21). The account is OpenZeppelin's smart account contract, opened through [Smart Account Kit](https://github.com/stellar/smart-account-kit) with a fingerprint or face, with no wallet to install or secret words. [Accounts](docs/architecture.md#accounts).
- **A wallet you already have.** A buyer can also enter the last spot or the fixed-price order with Varial (Freighter), xBull or Albedo through [Stellar Wallets Kit](https://github.com/Creit-Tech/Stellar-Wallets-Kit). The wallet signs the buyer's own steps, and the page compares the whole transaction with what was tapped before and after it signs. [`wallet.ts`](web/src/stellar/wallet.ts) · [`guard.ts`](web/src/stellar/guard.ts).
- **USDC [allowance](https://developers.stellar.org/docs/tokens/token-interface#allowances)** with an amount and a last ledger. The token enforces the limit a person gives an agent, not only our code. [With a limit](docs/agents.md#with-a-limit).

</details>

## Architecture

The React and TypeScript app prepares offers. The Rust contracts own order state and balances. The server handles agent requests and optional creative tools.

![Six Soroban contracts connect direct deposits, agent payments and example buyers to settlement or refunds](docs/images/order-flow.svg)

[System design](docs/architecture.md) · [Documentation index](docs/README.md)

### Contracts on Testnet

[Inspect the purchase contract](https://stellar.expert/explorer/testnet/contract/CDPDANCHNY6O6YGKH32OCAA5G4WV2O6MXEUT63NLHA56TRMCAPTM5RMQ)

<details>
<summary>All six contracts, addresses and Wasm hashes</summary>

Six contracts, none upgradeable. Ids and hashes come from [`deployments/testnet.json`](deployments/testnet.json). Mailbox and Person get a new address per order or per buyer, so their links open one published instance. A [Testnet reset](docs/evidence.md) would erase them and the linked transactions.

| Contract | Role | Id | Wasm hash |
|---|---|---|---|
| `nestra` | The group order. Holds the deposits until pickup | [`CDPDANCH…5RMQ`](https://stellar.expert/explorer/testnet/contract/CDPDANCHNY6O6YGKH32OCAA5G4WV2O6MXEUT63NLHA56TRMCAPTM5RMQ) | `1bfc9d07a2fc23a1ab3201e25f2a5d2b49604b8f96d921e00a4a71eb6bc2bd01` |
| `gate` | Gives the address of the mailbox of an agent's order | [`CAC6IRSJ…5KEJ`](https://stellar.expert/explorer/testnet/contract/CAC6IRSJMOVM5ENYZXQOSGQU7RBGTQGIAP6WUGOV4ZXOD7SMWP6C5KEJ) | `3da6ae3a00948a77b20565c62f5f826ba7068516e49325b0d394d91a04a39a97` |
| `mailbox` | Takes one spot with the x402 payment, or sends it back | [instance `CB7AWFOH…UK46`](https://stellar.expert/explorer/testnet/contract/CB7AWFOHUDH6M2GYQOG77YFRZSOBYN2D7SERDJNGACCDQCAF26LBUK46) | `e3a1fe4883f067176af60f0a04ab98e28a432a196ef8adb3cec400fec44f25a9` |
| `permit` | A person's spending limit for their agent, in one shop | [`CAEQDFUO…BHPX`](https://stellar.expert/explorer/testnet/contract/CAEQDFUOKJSVMGRACB4XZ3F42KA2A5ERL5RAPAU6Y33V4QCKWESGBHPX) | `8da6cbf5f1b78e3309dca694b1f0e0fcfad97cbbdb95996143661e9b83b1b7a0` |
| `demo` | Prepares a group order for each visitor and plays the shop | [`CAHYEA6Q…DCKJ`](https://stellar.expert/explorer/testnet/contract/CAHYEA6Q7KF47NT3LCG3PXALW46FROLMZTAB6OOX4TWEIY6FHP3YDCKJ) | `4fc4f7549657dfea4f8f6c6921ed02e940bf4cb6653860922bda78ca0d54d109` |
| `person` | One automatic buyer of the demo | [instance `CDVB6E6Q…APVH`](https://stellar.expert/explorer/testnet/contract/CDVB6E6QFT3KKEE4WLI5T3ZXYEWJN3BZNULQUSGRSV3AKOXCZLY4APVH) | `c7c1d5e36e806f19e0e3cff1a1d8b2b55f84fdbfe12c441233fdb9caae69165a` |

`node scripts/judge.mjs` compares all six with these hashes. [Build them yourself and compare](docs/transactions.md#the-code-here-is-the-code-on-stellar).

</details>

<a id="what-works-what-is-simulated-what-is-missing"></a>

## What runs today and what comes next

Transactions, deposits, refunds and settlement run on Stellar Testnet. On January 1, 2027 a buyer completed the demo purchase with their own Varial wallet: [deposit](https://stellar.expert/explorer/testnet/tx/2f6b0209f36435444d86d45be8285d97061f6df3bc624bf7ac78ff1b3f24dc52), [5.32 back](https://stellar.expert/explorer/testnet/tx/149a3e7f9f73e4636eda29ea2871b24a795e42d243bc3001478fcbeafb1f1c55) and [pickup](https://stellar.expert/explorer/testnet/tx/63110a965e6f8ccdc7ad06a00203b8dfb61cb1c7fa5ce9e8db119d0fe706c21c). The same day a Varial wallet deposited [exactly 14.6848 USDC](https://stellar.expert/explorer/testnet/tx/616a689b1641f3228704722941d2c19cb659d7e3dd3b86066deb6a154faa1878) in the fixed-price order and [confirmed the pickup](https://stellar.expert/explorer/testnet/tx/76a21b3434ad09d62dc017079e278f75062c6d90a53712dd5047d8e8d620cc43). The demo supplies the other buyers, supplier actions, example prices and physical pickup, and the team acts as the dispute arbiter.

[Evidence by claim](docs/claims.md)

## How to run

<a id="how-to-run-it"></a>

Install Git and Node.js 24. The purchase flow needs no secret keys.

```sh
git clone https://github.com/jfacundoayala/nestra
cd nestra/web
npm ci
npm run dev
```

Open `http://localhost:5173/?lang=en#/exact`. `VITE_NETWORK=none` runs without Testnet. Optional settings for development and AI providers are in [AGENTS.md](AGENTS.md).

<a id="verify-the-build"></a>

## Engineering checks

1,432 automated tests, 27 read-only Testnet checks and six reproducible contract builds.

| From | Run | Check |
|---|---|---|
| Repository root | `node scripts/judge.mjs` | 27 read-only Testnet checks after `npm ci` in `web`, including deployed hashes, payments and rejected actions |
| Repository root | `python scripts/verify_build.py --rebuild` | Rebuild six contracts from a reproducible source archive and compare with the Testnet record. [SEP-58 fields and prerequisites](contracts/README.md#reproduce-the-six-builds) |
| Repository root | `python scripts/prices.py` | Source prices, cutting layouts, savings and fees |
| `web` | `npm test` | 1,432 automated tests |
| `web` | `npm run build` | Production web build |

<details>
<summary>Rebuild instructions, continuous integration and test evidence</summary>

`sh contracts/build.sh` builds the six contracts and GitHub [compares them with the deployed ones](docs/transactions.md#the-code-here-is-the-code-on-stellar). For the next deployment, GitHub [attests six candidate builds](https://github.com/jfacundoayala/NESTRA/actions/runs/53138295397) under SEP-55 ([verify](contracts/README.md#candidate-provenance-for-the-next-deployment)).

[CI results](https://github.com/jfacundoayala/nestra/actions) · [Test coverage](docs/testing.md) · [Security reviews](docs/audits/README.md) · [Phone checklist](docs/phone-test.md)

</details>

## Roadmap

The full purchase already runs on Testnet. Next: the first real orders in Resistencia under a supplier agreement, measuring completed purchases, actual savings and repeat orders. Then workshops and small businesses, volume orders, a live currency ramp and an independent audit. Future agents could find opportunities within buyer-defined limits. [Roadmap and milestones](docs/roadmap.md)

<a id="ai-and-prior-work"></a>

## Team and prior work

<a id="team"></a>

**Lucía Paz and Juan Facundo Ayala have built NESTRA together since day one.** We are two students from Resistencia, Chaco. Lucía studies Industrial Design and Business Administration and leads design, product and sales. Juan Facundo studies Law, leads engineering, is a Stellar Ambassador and founded [chaco.dev](https://chaco.dev.ar). Our previous project, [UMBRAL](https://github.com/jfacundoayala/umbral), was selected for the BAF × Stellar Argentina Instawards in December 2026. [The project](docs/project.md).

<details>
<summary>Full Orbit timeline, credit and development tools</summary>

We built NESTRA during Stellar Hacks: Full Orbit, starting December 21, 2026. Public history begins December 23 with [commit `4e8ac20`](https://github.com/jfacundoayala/nestra/commit/4e8ac200951416666ab59fedb2218f57ae2f0a0b). NESTRA follows a web prototype Lucía made. [Brand files](docs/brand).

Lucía Paz and Juan Facundo Ayala made NESTRA with the help of AI tools. We used Claude Code, Codex, Grok Bot, Grok Build and [Stellar Raven](https://raven.stellar.org/playground). The cofounders made the product decisions and reviewed the work.

</details>

[MIT license](LICENSE) · [Third-party credits](THIRD_PARTY.md)
