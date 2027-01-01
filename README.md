<p align="center"><img src="docs/images/logo.png" width="104" alt="NESTRA"></p>
<h1 align="center">NESTRA</h1>
<p align="center"><b>Buy what you need. Better prices. Less waste.</b></p>
<p align="center">
  <a href="https://nestramarket.vercel.app/?lang=en#/last-spot"><img alt="Try the demo" src="https://img.shields.io/badge/Try_the_demo-6A1528?style=for-the-badge"></a>&nbsp;
  <a href="https://nestramarket.vercel.app/video/nestra-demo-en.mp4"><img alt="Watch the video" src="https://img.shields.io/badge/Watch_the_video-1B1B1D?style=for-the-badge"></a>
</p>

**NESTRA lets people buy a material together. Each one takes and pays only for the part they need, and a Soroban contract holds the USDC until pickup.** In the demo the whole board costs 43.68 test USDC and Mary's piece costs 14.68, already cut. That is **66% less** than the whole board and 33% less than the same piece cut on its own at 22.00. The prices are examples. Built for **Stellar Hacks: Full Orbit**, on Stellar Testnet.

## Verify NESTRA in 60 seconds

No install, wallet or keys.

| See | Open |
|---|---|
| A completed group order | [Receipt of order 1673](https://nestramarket.vercel.app/?lang=en#/receipt/1673). Five payments from our own test accounts, 243.36 test USDC, zero change |
| A refund when the group fell short | [Order 1672](docs/exact-deposit.md#check-the-two-orders). Mary took back all 14.6848 test USDC |
| The contract that holds the money | [`nestra` on Stellar Expert](https://stellar.expert/explorer/testnet/contract/CDPDANCHNY6O6YGKH32OCAA5G4WV2O6MXEUT63NLHA56TRMCAPTM5RMQ) |
| An agent that pays with x402, and its cap | [Order 1670](docs/agents.md#verify-an-x402-purchase) · [the cap](docs/agents.md#check-the-spending-cap) |
| What shops and students told us | [Market validation](docs/market-validation.md) |

Make your own purchase with the [5-minute guide](docs/test-guide.md). [evidence on one page](docs/evidence.md) · [every claim and its proof](docs/claims.md) · [transactions](docs/transactions.md) · one command, `node scripts/judge.mjs`

## Who it is for

**First: Industrial Design students at the Faculty of Architecture and Urbanism of UNNE (FAU-UNNE) in Resistencia, Argentina.** The degree had 364 students in 2025 and the school 5,453 with Graphic Design and Architecture ([UNNE statistics](https://www.unne.edu.ar/wp-content/uploads/Estudiantes2025.pdf), cited in [first market](docs/pilot.md#with-whom)). These counts are people, not buyers.

**The problem as we live it.** Materials for course projects are hard to find, expensive and sold in sizes larger than one project needs. The rest is wasted. Lucía, our cofounder, studies Industrial Design there. Her team bought a full board for a university project and took nearly half of it home unused. [Field notes](docs/field-notes.md).

**Next, as a hypothesis we have not tested:** makers and self-taught builders, small workshops and SMEs in north-east Argentina. We have not talked with a workshop or an SME as a buyer.

## How one small piece lowers the price

Two businesses order two full boards each. Three people need smaller pieces of MDF, which all fit on **one more board**. When Mary pays for the last piece, that board counts toward the supplier's volume price: **2 + 2 + 1 = 5 boards**.

| Buyer | Before | With the group | Savings |
|---|---:|---:|---:|
| Mary, against one whole uncut board | 43.68 | 14.68 | **66%** |
| Mary, against the same piece cut on its own | 22.00 | 14.68 | 33% |
| Sign shop, two boards | 87.36 | 81.12 | 6.24 |
| Small business, two boards | 87.36 | 81.12 | 6.24 |

In this example the three buyers pay 19.80 test USDC less together. Mary's piece fills the fifth board, so each buying business pays 6.24 less. Mary pays 7.32 less than for that piece cut alone.

Mary's cost includes cutting and the buyer fee. The 43.68 is the group's price per board before the last spot fills. [What each figure includes](docs/business-model.md#what-you-gain-is-more-than-the-discount).

## Business model

**NESTRA earns when a purchase is completed and nothing when an order fails.** The buyer pays 4% on materials and cutting, and each provider pays 4% on its own share. USDC only. Each buyer arranges pickup. The numbers are modeled, not earned. [Follow the money](docs/business-model.md).

<a id="what-is-new"></a>

## What makes NESTRA different

**Splitting a bill divides a price that is already set. NESTRA lowers the price itself, before the shop is paid.**

| | Buying alone | Splitting a bill | NESTRA |
|---|---|---|---|
| Price | The shop's price for one buyer | The same total, divided | Drops when the group reaches a volume step |
| Material | Often a whole unit, with leftovers | Not its job | Each buyer takes the piece they need |
| Who holds the money | The shop, at the sale | Usually whoever paid first | A contract, until pickup or refund |

General descriptions, not measurements. A product can do more than its row says. [The longer comparison](docs/technical-overview.md#next-to-other-ways-of-paying-together)

- **A shared unit counts only when it is full.** A board split into different sizes joins the group order as one unit only when every spot is paid, so the last small buyer can move everyone to a cheaper price step. Rule: [`complete`](https://github.com/jfacundoayala/nestra/blob/main/contracts/nestra/src/lib.rs#L286-L288) and [`complete_count`, `demand_at`, `clearing_price`](https://github.com/jfacundoayala/nestra/blob/main/contracts/nestra/src/lib.rs#L324-L341). Test with demo numbers: [`the_last_place_completes_the_sheet_and_lowers_everyones_price`](https://github.com/jfacundoayala/nestra/blob/main/contracts/nestra/src/test.rs#L768).
- **An x402 payment that takes a spot in a shared order and waits for the pickup.** The x402 `exact` scheme we use settles to the `payTo` address during the request. Here the agent's [20 USDC go to a contract made for that order](https://stellar.expert/explorer/testnet/tx/9dd33fb3ba63185d971be70151a245931f177156e9b06d97e736baae68ecdeb5), which [moves them into the purchase contract](https://stellar.expert/explorer/testnet/tx/86aabe95f0b8a6b3f93e1863f6f0d0196bbc02d9356f1e81f897fd15b791ca02). No AI decides where the money goes. The agent can only deposit. The person who receives the piece confirms the pickup from their own account. Then the shop is paid. [All five steps](docs/transactions.md#an-ai-agent-buys-with-x402).

**What is not new:** group buying with price steps, escrow with a refund, spending limits for agents, and escrow behind an agent's payment. All four exist already, on Stellar too. [What we compared and how](docs/technical-overview.md#what-is-new).

## Try the product

**[Take the last spot as Mary](https://nestramarket.vercel.app/?lang=en#/last-spot)** to see the price drop after others have committed.

1. Press **Try it without an account**, then **Deposit 20.00 USDC**. Open **See how you unlocked the discount** to see what the other two orders gain.
2. Press **See my order**, then **Close the group order**. Press **Get 5.32 USDC back** to claim the difference between Mary's deposit and her cost.
3. Press **Play the shop and say it’s ready**. The money stays in the contract until you press **I picked it up**. Under **Check it on Stellar**, open **Payment to shop and workshop**.

![Screens from the simulation: Mary chooses a piece, completes the group, and checks her purchase](docs/images/last-spot.png)

**Another way to pay: [the exact price](https://nestramarket.vercel.app/?lang=en#/exact).** One price that applies only if the group fills, so there is no change to take back. Compare the same piece at 22 USDC alone and 14.6848 USDC together. Press **Deposit 14.6848 USDC**, keep the tab open for about three minutes, then press **Confirm simulated pickup**. The page reads all five payments from Stellar Testnet.

To watch, press **Start** in [the automatic demo](https://nestramarket.vercel.app/?lang=en#/judge). One order reaches pickup. In the other the shop is late and the buyer gets the full deposit back. If Testnet is down, use the [simulation](https://nestramarket.vercel.app/?simulation&lang=en#/last-spot).

## What works, what is simulated, what is missing

| Works on Testnet today | Simulated or example | Not built or not proved yet |
|---|---|---|
| Deposit, close, refund on request, pickup and payment to shop and workshop ([five transactions](docs/transactions.md#a-whole-purchase)) | People, shops, workshops and every price in the demo | A real purchase. No real money has moved and there are no users |
| Full refund when the group does not fill or the shop is late ([proof](docs/evidence.md#what-is-proved)) | The shop saying the goods are ready. You press a button for it | A third-party audit. Nobody outside the team has audited the contracts |
| Exact deposit with zero change in order 1673, and a full refund in order 1672 when the group fell short ([receipts](docs/exact-deposit.md)) | The physical cut and pickup | Paying in pesos. No anchor is connected |
| Your own plan in **Cut**, shared by link between two accounts | Listings in **Bulk** and **Explore**, apart from the live last spot | A relayer that pays network fees for buyers |
| An agent buys with x402 or within a limit its person signed ([agents](docs/agents.md)) | The practice agent, which is a program run by the page | An independent arbiter. On Testnet it is our team |
| Passkey account, tested in desktop browsers with a simulated fingerprint | Pictures in **Inspire**, which are illustrations | Passkeys on real phones, still to be tested ([checklist](docs/phone-test.md)) |

The full list is in [what is real and what is not](docs/technical-overview.md#what-is-real-and-what-is-not), [known limits](docs/technical-overview.md#known-limits) and [security](docs/security.md).

## Why Stellar

<a id="blockchain-for-the-real-economy"></a>

Strangers pay before anyone knows if the group will fill, so somebody has to hold the money. Here a contract does, with no administrator and no upgrades. It can pay only the shop, the workshop and our fee, or send the money back to its buyer when the buyer asks, as in [order 1672](docs/exact-deposit.md#check-the-two-orders). [Why a blockchain, and why Stellar](docs/why-stellar.md).

### Built with Stellar's 2026 stack

Three pieces that went live in 2026. Testnet and Mainnet now run Protocol 30.

| Piece | How NESTRA uses it | See it |
|---|---|---|
| [x402 on Stellar](https://developers.stellar.org/docs/build/agentic-payments/x402) | Our test agent, built with the stock x402 client, pays its deposit over HTTP with no network fee. Our server is the facilitator, on Testnet only. Capped at 15 USDC per payment, the client refused a 20 USDC deposit before any transaction | [Order 1670](docs/agents.md#verify-an-x402-purchase) · [the cap](docs/agents.md#check-the-spending-cap) |
| [Protocol 26](https://developers.stellar.org/docs/tokens/stellar-asset-contract#creating-trustlines-from-a-contract): a contract can create a trustline | A new test account receives USDC and gets its order ready in one transaction | [Transaction](https://stellar.expert/explorer/testnet/tx/1f62bc08cfdbb8327d584872140490164d7b9cd8307bf71853528ae735e2707a) |
| [Protocol 27](https://developers.stellar.org/docs/build/guides/transactions/signing-soroban-invocations#auth-entry-structure): address-bound credentials ([CAP-71](https://github.com/stellar/stellar-protocol/blob/master/core/cap-0071.md)) | Each fingerprint approval also signs its account's address, which the page checks first | [`guard.ts`](web/src/stellar/guard.ts) |

Also from Stellar:

- **Passkeys.** Stellar contracts can check a passkey signature (secp256r1, since Protocol 21). The account is OpenZeppelin's smart account contract, opened through [Smart Account Kit](https://github.com/stellar/smart-account-kit) with a fingerprint or face, with no wallet to install or secret words. [Accounts](docs/architecture.md#accounts).
- **USDC [allowance](https://developers.stellar.org/docs/tokens/token-interface#allowances)** with an amount and a last ledger. The token enforces the limit a person gives an agent, not only our code. [With a limit](docs/agents.md#with-a-limit).

### Contracts on Testnet

Six contracts, none upgradeable. Ids and hashes come from [`deployments/testnet.json`](deployments/testnet.json). Mailbox and Person get a new address per order or buyer, so their links open one published instance.

| Contract | Role | Id | Wasm hash |
|---|---|---|---|
| `nestra` | The group order. Holds the deposits until pickup | [`CDPDANCH…5RMQ`](https://stellar.expert/explorer/testnet/contract/CDPDANCHNY6O6YGKH32OCAA5G4WV2O6MXEUT63NLHA56TRMCAPTM5RMQ) | `1bfc9d07a2fc23a1ab3201e25f2a5d2b49604b8f96d921e00a4a71eb6bc2bd01` |
| `gate` | Gives the address of the mailbox of an agent's order | [`CAC6IRSJ…5KEJ`](https://stellar.expert/explorer/testnet/contract/CAC6IRSJMOVM5ENYZXQOSGQU7RBGTQGIAP6WUGOV4ZXOD7SMWP6C5KEJ) | `3da6ae3a00948a77b20565c62f5f826ba7068516e49325b0d394d91a04a39a97` |
| `mailbox` | Takes one spot with the x402 payment, or sends it back | [instance `CB7AWFOH…UK46`](https://stellar.expert/explorer/testnet/contract/CB7AWFOHUDH6M2GYQOG77YFRZSOBYN2D7SERDJNGACCDQCAF26LBUK46) | `e3a1fe4883f067176af60f0a04ab98e28a432a196ef8adb3cec400fec44f25a9` |
| `permit` | A person's spending limit for their agent, in one shop | [`CAEQDFUO…BHPX`](https://stellar.expert/explorer/testnet/contract/CAEQDFUOKJSVMGRACB4XZ3F42KA2A5ERL5RAPAU6Y33V4QCKWESGBHPX) | `8da6cbf5f1b78e3309dca694b1f0e0fcfad97cbbdb95996143661e9b83b1b7a0` |
| `demo` | Prepares a group order for each visitor and plays the shop | [`CAHYEA6Q…DCKJ`](https://stellar.expert/explorer/testnet/contract/CAHYEA6Q7KF47NT3LCG3PXALW46FROLMZTAB6OOX4TWEIY6FHP3YDCKJ) | `4fc4f7549657dfea4f8f6c6921ed02e940bf4cb6653860922bda78ca0d54d109` |
| `person` | One automatic buyer of the demo | [instance `CDVB6E6Q…APVH`](https://stellar.expert/explorer/testnet/contract/CDVB6E6QFT3KKEE4WLI5T3ZXYEWJN3BZNULQUSGRSV3AKOXCZLY4APVH) | `c7c1d5e36e806f19e0e3cff1a1d8b2b55f84fdbfe12c441233fdb9caae69165a` |

## Architecture

```text
web/            React 19 + TypeScript page. Only web/src/stellar reads, signs and sends
web/server/     Three functions: /api/agents (x402), /api/inspire, /api/picture. None decides where money goes
contracts/      Six Soroban contracts in Rust. contracts/nestra holds the money
scripts/        judge.mjs, solvency.mjs, prices.py, deploy.sh
deployments/    testnet.json, the ids and hashes the page reads
docs/           Evidence, claims, transactions, business and market notes
Person or agent -> deposit into nestra -> group closes at the best price step reached
  -> change back on request -> shop says ready -> buyer confirms pickup -> shop, workshop and fee
  (group not full, or shop late: each buyer takes the deposit back)
```

No database. Orders, spots and balances are read from the contract. [Architecture](docs/architecture.md) · [contract rules](docs/contract.md) · [technical overview](docs/technical-overview.md)

## Market fit

<a id="why-now-and-why-here"></a>

**Buying only a part usually costs more per square meter.** In 17 of the 24 shops we found in Argentina that publish both prices, every smaller piece we read costs more per square meter. In 4 it never does and in 3 it depends on size. [The 24 shops](docs/business-model.md#buying-only-a-part-costs-more-per-square-meter).

- **Shops.** In Resistencia, 14 shops across seven material categories told us they could receive one combined order. We have not asked them about the 4% fee, being paid after pickup or USDC, and none is a partner. [Who we asked](docs/supplier-inquiry.md).
- **Students.** Lucía asked six Industrial Design classmates informally. We have written answers from three: one had to buy a whole board, one ran short and one bought extra to allow for mistakes. [Field notes](docs/field-notes.md#what-lucía-asked-other-students).
- **Next.** The first real group order in Resistencia, to measure completed purchases, savings and later repeat orders. [First market](docs/pilot.md) · [what each number means](docs/market-validation.md).

<details>
<summary>Published prices in pesos, outside the demo</summary>

For 5.5 mm MDF, a full board costs ARS 34,099. A shared quarter including cutting and fees costs ARS 13,221, or 61% less than the full board. The buyer pays ARS 11,432 per square meter instead of ARS 7,167 but avoids buying 3.60 m² of unneeded material. A calculation, not a sale. Run `python scripts/prices.py` to repeat it.

</details>

## How to run

<a id="how-to-run-it"></a>

Install Git and Node.js 24. Testnet is the default and needs internet, but no secret keys.

```sh
git clone https://github.com/jfacundoayala/nestra
cd nestra/web
npm ci
npm run dev
```

Open `http://localhost:5173/?lang=en#/last-spot`. Use `VITE_NETWORK=none` for a local simulation. Optional settings for development and AI providers are in [AGENTS.md](AGENTS.md). Keep provider keys on the server.

## Verify the build

This is a rebuild-and-compare check and not a SEP-55 attested build. `sh contracts/build.sh` builds the six contracts and GitHub [compares them with the deployed ones](docs/transactions.md#the-code-here-is-the-code-on-stellar). Those carry no `source_repo` entry or GitHub attestation ([roadmap](docs/roadmap.md#finish-what-is-open)).

From the repository root, `node scripts/judge.mjs` compares the six deployed contracts with the recorded hashes, traces Mary's payment and asks the live contract for ten things it must refuse. On December 31, 2026 it printed `27 ok, 0 FAIL` after `npm ci` in `web`, with a difference of 0 between what the contract holds and what it owes. Run `npm test` (1,266 unit tests) and `npm run build` inside `web`.

[Inspect the NESTRA contract](https://stellar.expert/explorer/testnet/contract/CDPDANCHNY6O6YGKH32OCAA5G4WV2O6MXEUT63NLHA56TRMCAPTM5RMQ) or [Mary's pickup](https://stellar.expert/explorer/testnet/tx/2fc084665281401210f15703b0b29978649d3fc827a14edf90a038f061ceeffc) · [all the test commands](docs/testing.md) · [latest CI results](https://github.com/jfacundoayala/nestra/actions/workflows/ci.yml) · [what our own reviews found](docs/audits/reviews.md)

## Roadmap

First real orders with FAU-UNNE students and a shop that sells and cuts in the same place. Then an outside audit, an independent arbiter, network fees paid for the buyer and a way to pay in pesos, before any real money. [Roadmap](docs/roadmap.md) · [Documentation](docs/README.md)

<a id="ai-and-prior-work"></a>

## Team and prior work

We wrote all the code here during Stellar Hacks: Full Orbit, from December 21, 2026. Public history starts on December 23, 2026 with [commit `4e8ac20`](https://github.com/jfacundoayala/nestra/commit/4e8ac200951416666ab59fedb2218f57ae2f0a0b). NESTRA follows a web prototype Lucía made. [Brand files](docs/brand).

Lucía Paz and Juan Facundo Ayala made NESTRA with the help of AI tools. We used Claude Code, Codex, Grok Bot, Grok Build and [Stellar Raven](https://raven.stellar.org/playground). The cofounders made the product decisions and reviewed the work.

<a id="team"></a>

**Lucía Paz and Juan Facundo Ayala have built NESTRA together since day one.** We are two students from Resistencia, Chaco. Lucía studies Industrial Design and Business Administration and leads design, product and sales. Juan Facundo studies law, leads engineering and founded [chaco.dev](https://chaco.dev.ar). Our previous project, [UMBRAL](https://github.com/jfacundoayala/umbral), was selected for the BAF × Stellar Argentina Instawards in December 2026. [The project](docs/project.md).

[MIT license](LICENSE) · [Third-party credits](THIRD_PARTY.md)
