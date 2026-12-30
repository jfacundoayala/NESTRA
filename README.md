<p align="center"><img src="docs/images/logo.png" width="104" alt="NESTRA"></p>
<h1 align="center">NESTRA</h1>
<p align="center"><b>Buy materials together. Pay only for your part.</b></p>
<p align="center">
  <a href="https://nestramarket.vercel.app/?lang=en#/last-spot"><img alt="Try the demo" src="https://img.shields.io/badge/Try_the_demo-6A1528?style=for-the-badge"></a>&nbsp;
  <a href="https://nestramarket.vercel.app/video/nestra-demo-en.mp4"><img alt="Watch the video" src="https://img.shields.io/badge/Watch_the_video-1B1B1D?style=for-the-badge"></a>
</p>

## What NESTRA does

We built NESTRA for **Stellar Hacks: Full Orbit** to show how a shared purchase on Stellar can lower the price for every buyer in a group.

NESTRA helps students, makers, workshops, and small businesses buy materials together. Buyers choose the pieces they need. When those pieces fill a board, the group can reach a volume discount that lowers the price for everyone. On completed orders, our [business model](docs/business-model.md) charges buyers 4% and each provider 4% of its share.

In her first year studying industrial design, our cofounder Lucía and her classmates bought a full board for a university project. Nearly half went unused. [Lucía’s experience](docs/field-notes.md#lucías-own-purchase) inspired a question. Could another buyer use the rest and lower the cost for both?

## Who it is for

Anyone who needs less than shops sell at a time. We want to start in Resistencia with students at the National University of the Northeast (Universidad Nacional del Nordeste, UNNE), the public university in Resistencia, Chaco, Argentina. The same contract works for wood, acrylic, stone, glass, metal, fabric and leather. [First market](docs/pilot.md).

## One small purchase can lower the price for everyone

Mary needs a piece of MDF, an engineered wood product used in furniture. Two businesses have already ordered four units. Mary’s piece completes the fifth and unlocks a lower price for the group.

**Stellar Testnet demo · USDC with no real-world value.** Mary pays **14.68 USDC** for her cut, including the buyer fee.

| Instead of | Cost in USDC | Mary saves |
|---|---:|---:|
| The whole board | 43.68 | **66% less** |
| The same piece cut on its own | 22.00 | **33% less** |

*Illustrative prices. The 14.68 and the 43.68 include our 4% fee. The whole board comes uncut, at the group's price before it drops. The board of the demo is 1.20 × 0.80 m and her piece is about 15% of it. [All the conditions](docs/business-model.md#what-you-gain-is-more-than-the-discount).*

## How it works

1. A person picks a piece and joins an open order.
2. They deposit USDC into a Soroban contract on Stellar Testnet.
3. The order closes when it fills or at its deadline, and the final price is fixed.
4. Each person takes back what they did not spend. In the demo they press **Get 5.32 USDC back**.
5. The shop says the goods are ready. The pickup confirmation pays the shop and the cutting workshop. The fee waits in the contract.
6. If the shop misses the deadline, each person can take their money back.

[Architecture](docs/architecture.md) and [the contract](docs/contract.md).

## Judge this in 60 seconds

No wallet setup or real funds required. Open **[the last spot](https://nestramarket.vercel.app/?lang=en#/last-spot)** and tap these buttons. Test network slow or down? Use [the simulation](https://nestramarket.vercel.app/?simulation&lang=en#/last-spot) and start at step 2.

| Tap | You see |
|---|---|
| 1. **Try it without an account** | A test account with test money |
| 2. **Deposit 20.00 USDC** | Three cuts complete one unit. Two earlier orders of two units each bring the total to five and unlock the discount |
| 3. **See my order**, then **Close the group order** | The final price is fixed |
| 4. **Get 5.32 USDC back** | You take back what you did not spend |
| 5. **Play the shop and say it’s ready**, then **I picked it up** | The shop and the workshop are paid. **Check it on Stellar** has a link for each step |

![One open spot, the funded group at a lower price and where the money went](docs/images/last-spot.png)

*Screens of the simulation with made-up people and prices. In the live demo each step is a real transaction.*

With more time ([full guide](docs/test-guide.md)):

- **[Watch it run by itself](https://nestramarket.vercel.app/?lang=en#/judge)** and tap **Start**. A program plays one order that works and one that fails.
- **[What if something goes wrong?](https://nestramarket.vercel.app/?lang=en#/what-if)** Tap **Let the shop miss the deadline**. Mary gets her 20.00 back and the shop is not paid.
- **[Try to cheat](https://nestramarket.vercel.app/?lang=en#/cheat)** and tap **Try the six**. The live contract refuses each one and says why.
- **[Cut](https://nestramarket.vercel.app/?lang=en#/cut).** Enter your pieces, go to **Share material** and tap **Create shared order**. A second account takes the rest if you open your link in a private window.
- **One command.** `node scripts/judge.mjs` tries to cheat the live contract in ten ways and gets ten refusals. It needs only Node 22 or newer and nothing is signed or sent.

## Market fit

[Compare three buyers’ costs in Argentine pesos](https://nestramarket.vercel.app/?lang=en#/shared-quote). This simulation shows the exact amount each buyer would deposit, with pickup costs listed separately. The Stellar Testnet demo still uses a maximum deposit and returns the difference.

**14 suppliers across seven material categories in Resistencia, Argentina, confirmed they could accept a combined order.** A local quote put a whole MDF board at ARS 135,978.57. Our example fits eight pieces for three projects onto roughly 91% of that board.

Five require at least half a unit. Four described potential discounts. One supplier reported both, giving us **eight distinct suppliers with a minimum size or a price break**. Two glass shops quoted the same price either way. This is why NESTRA compares costs for each buyer in its pricing example.

[Terms by category](docs/supplier-inquiry.md) · [Buyer experiences](docs/field-notes.md) · [Savings and fees](docs/market-validation.md)

## What is unfinished or mocked

<a id="what-is-real-and-what-is-simulated"></a>

| Real, on Stellar testnet | Simulated |
|---|---|
| Deposits, refunds and payments in the last spot, **Cut**, **Watch it run by itself** and **What if something goes wrong?** | People, shops, workshops, demo prices and the notice that the goods are ready |
| The limit you give an agent | **Bulk** and **Explore**, except the last spot at Taller Norte |

All the money is test money. **Inspire** suggests what to make from the 42 ideas we wrote and from an AI. [Known limits](docs/technical-overview.md#known-limits).

## Verify the evidence

[CI results](https://github.com/jfacundoayala/nestra/actions/workflows/ci.yml) · [Verify deployed contracts](https://github.com/jfacundoayala/nestra/actions/workflows/verify-contracts.yml)

[Watch the English demo](https://nestramarket.vercel.app/video/nestra-demo-en.mp4) · [Try the live flow](https://nestramarket.vercel.app/?lang=en#/last-spot)

## Contract IDs

Live demo: [https://nestramarket.vercel.app](https://nestramarket.vercel.app)

| Contract | ID | Role |
|---|---|---|
| NESTRA | [`CDPDANCHNY6O6YGKH32OCAA5G4WV2O6MXEUT63NLHA56TRMCAPTM5RMQ`](https://stellar.expert/explorer/testnet/contract/CDPDANCHNY6O6YGKH32OCAA5G4WV2O6MXEUT63NLHA56TRMCAPTM5RMQ) | Holds the money until the pickup |
| Demo | [`CAHYEA6Q7KF47NT3LCG3PXALW46FROLMZTAB6OOX4TWEIY6FHP3YDCKJ`](https://stellar.expert/explorer/testnet/contract/CAHYEA6Q7KF47NT3LCG3PXALW46FROLMZTAB6OOX4TWEIY6FHP3YDCKJ) | Prepares each visit |
| Gate | [`CAC6IRSJMOVM5ENYZXQOSGQU7RBGTQGIAP6WUGOV4ZXOD7SMWP6C5KEJ`](https://stellar.expert/explorer/testnet/contract/CAC6IRSJMOVM5ENYZXQOSGQU7RBGTQGIAP6WUGOV4ZXOD7SMWP6C5KEJ) | Receives orders that agents pay with x402 |
| Permit | [`CAEQDFUOKJSVMGRACB4XZ3F42KA2A5ERL5RAPAU6Y33V4QCKWESGBHPX`](https://stellar.expert/explorer/testnet/contract/CAEQDFUOKJSVMGRACB4XZ3F42KA2A5ERL5RAPAU6Y33V4QCKWESGBHPX) | Keeps the limit you give your agent |

Mailbox and Person are created from uploaded Wasm as instances. Their hashes are in [`deployments/testnet.json`](deployments/testnet.json) and [the six contracts](docs/technical-overview.md#the-six-contracts-on-testnet). Example instances are in [Transactions](docs/transactions.md).

**One finished order.** [deposit](https://stellar.expert/explorer/testnet/tx/b04f4d8a5e03266743b22586269ec4779c3607eb1aee66651fd279d32791f2ed) → [close](https://stellar.expert/explorer/testnet/tx/ff8cf1d488b94062d847e31b523f622fbeed15de0fe009513201da5e899ae2c6) → [5.32 back](https://stellar.expert/explorer/testnet/tx/ba01e527bb55b03ec52b644023c1e15a7ca4b898d7c78a78f517a94ad08fe26c) → [shop ready](https://stellar.expert/explorer/testnet/tx/1210d8a9654f432db5bbc48e54ade7722c80db62541ad61094fd54efeb602820) → [pickup](https://stellar.expert/explorer/testnet/tx/2fc084665281401210f15703b0b29978649d3fc827a14edf90a038f061ceeffc).
[Evidence](docs/evidence.md) has the judge command and what is not proved yet.

| Criterion | More proof |
|---|---|
| **Working product** (30) | [CI](https://github.com/jfacundoayala/nestra/actions/runs/51842942887) played the demo on its own Stellar network at commit `2ee6406` |
| **Innovation** (25) | [What is new](#what-is-new). A funded set of cuts counts as one unit of a bigger order. [The rule](contracts/nestra/src/lib.rs#L324-L341) and [its test](contracts/nestra/src/test.rs#L768) |
| **Real market** (25) | [Market fit](#market-fit). A calculated [17.5% to 41% less](#the-problem) than the same piece cut alone, at published prices. [Why now](#why-now-and-why-here) and [why us](#team) |
| **Code quality** (20) | The tests caught 149 of the [151 faults we put in the contracts](docs/audits/broken-rules.md). GitHub [matched the six contracts on testnet with this code](https://github.com/jfacundoayala/nestra/actions/runs/51842942854) |

## The problem

<a id="does-it-save-with-real-prices"></a>

Lucía’s team built this table for [their university project](docs/field-notes.md#lucías-own-purchase). One classmate [described a similar constraint](docs/field-notes.md#what-lucía-asked-other-students). “I had to buy the whole board” (translated).

<img src="web/public/vertice-estudio.webp" width="220" alt="VÉRTICE, a small wooden work table with a green drawer and green legs">

Lucía asked three first-year classmates about their last purchase. Makers already coordinate purchases in [Austin](https://yo.asmbly.org/t/14462), [Vancouver](https://talk.vanhack.ca/t/acrylic-sheet-group-buy/11538) and [London](https://discourse.southlondonmakerspace.org/t/buying-wood-gang-up/24887/11). In one furniture factory in Ecuador [19% of the chipboard](docs/business-model.md#how-much-of-a-board-is-wasted) did not become a part, counting reusable offcuts.

**Why not just buy a part?** In 17 of the 24 shops we found that publish both prices a part always costs more per square meter. In 4 it never does and in 3 it depends. Three of the 52 shops we read [sell only full units](docs/business-model.md#buying-only-a-part-costs-more-per-square-meter).

At published prices one quarter of the shared material would cost **17.5% to 41% less** than the same piece cut alone. It is a calculation without delivery. [`python scripts/prices.py`](scripts/prices.py) repeats it.

| One quarter, cutting and fee included | Cut alone | With NESTRA | Less |
|---|---:|---:|---:|
| MDF 5.5 mm | ARS 22,423 | **ARS 13,221** | **41%** |
| Melamine 18 mm | ARS 36,278 | **ARS 29,534** | **18.6%** |
| MDF 18 mm | ARS 33,292 | **ARS 27,462** | **17.5%** |

**Compared with the full unit.** The 5.5 mm MDF costs ARS 34,099 per unit and your quarter ARS 13,221, which is 61% less. Each m² costs more (ARS 11,432 against 7,167) but you skip 3.60 m² you did not need.

**A real quote.** One white 18 mm MDF board, 2.60 x 1.83 m, costs ARS 135,978.57. This shop sells whole boards only. In the worked example, sharing saves 61% to 72%. The three people are an example. Cutting is quoted separately. [Supplier inquiry](docs/supplier-inquiry.md).

## What is new

When every piece is funded, the shared material counts as one unit of a bigger order. That is how one small piece can lower the price for people they never met. [What we found](docs/technical-overview.md#what-is-new).

**Why our own contract and not a generic escrow.** A generic escrow holds one payer's money for one payee and releases it when something happens. NESTRA needs many strangers buying parts of the same material, a price that drops for everyone as the order fills, pieces of different sizes that must fit in the material, and one payment split between shop, cutting workshop and fee. For example, four people who each need a different length of the same roll of fabric.

## Why Stellar

<a id="blockchain-for-the-real-economy"></a>
<a id="why-a-blockchain-and-why-stellar"></a>
<a id="where-your-money-goes"></a>

**The hard part is who holds the money.** Strangers pay before anyone knows if the group will fill up. Nobody has a key to take it or change the rules, not even us. [The longer answer](docs/why-stellar.md).

| What happened | Who gets the money | Proof |
|---|---|---|
| You confirm the pickup | The shop and the workshop. Our fee waits in the contract | [Payment](https://stellar.expert/explorer/testnet/tx/2fc084665281401210f15703b0b29978649d3fc827a14edf90a038f061ceeffc) |
| The final price is below your deposit | You, the difference | [Refund](https://stellar.expert/explorer/testnet/tx/ba01e527bb55b03ec52b644023c1e15a7ca4b898d7c78a78f517a94ad08fe26c) |
| The group misses the shop's minimum or the shop is late | Each buyer, all of it | [No group](https://stellar.expert/explorer/testnet/tx/5f6dc47336b1fae93d629d95dbe2710b45a80e77f72ebf16526097ab868941e0), [late shop](https://stellar.expert/explorer/testnet/tx/5d8dac961d132e5af25f3c579ee7815d9ff18f8774f5fd8c386c89c8f382ddb8) |
| You report a problem before the deadline | Frozen until an arbiter refunds you or pays the shop and the workshop | [Refund](https://stellar.expert/explorer/testnet/tx/e88ea9b001db316e81c5ce841ea77acffb8df1c89d99c94cb9b2eac01b489b79) |

- **Low cost.** Mary's five steps cost [0.035 XLM](docs/business-model.md#what-it-costs-to-run) in that run, less than one US cent.
- **A stable amount.** Circle issues USDC on Stellar, so a deposit can wait in dollars.
- **No secret words.** The account opens with a fingerprint or face. Passkeys were tested in desktop browsers.

On the test network our team is the arbiter. [Path to mainnet](docs/roadmap.md#path-to-mainnet). [Every rule and deadline](docs/contract.md).

## Business model

| Who | What they get | What they pay |
|---|---|---|
| Buyer | A piece of the size they need | 4%, already inside the price they see |
| Shop | A full sale, with the money already deposited | 4% of its gross share |
| Workshop | All the cuts of one job | 4% of its gross share |
| NESTRA | 4% from the buyer and 4% from the seller, only when an order is paid | Nothing if the group fails or the money is returned |

[Business model](docs/business-model.md).

## Why now, and why here

We come from Chaco. With Corrientes, Formosa and Misiones it forms the northeast of Argentina. We want to start in Resistencia with UNNE students of Industrial Design, Graphic Design and Architecture as the first market. The region is young, and exports from the northeast grew 20.9% in 2025 while those of the whole country grew 9.3%. [The data and its limits](docs/pilot.md#why-here).

## How to run

<a id="how-to-run-it"></a>

1. Install Git and Node.js 24. The Testnet demo needs internet access. No wallet or secret keys are required.
2. `git clone https://github.com/jfacundoayala/nestra`
3. `cd nestra/web`
4. `npm ci`
5. `npm run dev`
6. Open `http://localhost:5173/#/last-spot` and tap **Try it without an account**.

Live, with no install: [https://nestramarket.vercel.app](https://nestramarket.vercel.app)

For a simulation, add `?simulation` before the `#`, or start with `VITE_NETWORK=none`.

Optional names, with no values:

- `VITE_NETWORK`: `testnet` by default, `none` for a simulation
- `VITE_OPEN_MINUTES`: shortens the demo closing time, for tests
- `GEMINI_API_KEY`: lets Inspire ask an AI for ideas
- `GROQ_API_KEY`: the same ideas from Groq
- `INSPIRE_PROVIDER`: `groq` chooses Groq when both keys are set
- `INSPIRE_MODEL`, `INSPIRE_GROQ_MODEL`, `INSPIRE_PICTURE_MODEL`: other model names
- `INSPIRE_PICTURES`: `on` allows AI pictures
- `SITE_URL`: the address used in link previews

`node scripts/judge.mjs` needs Node 22 or newer.

## Tests

The web tests need Node 24 and the contract tests need Rust 1.99.1.

```sh
(cd web && npm ci && npm test)
(cd contracts/nestra && cargo test --locked)
```

The main contract has 82 tests and all the contracts have 115 passing tests, plus 1 ignored. The web has 1,248 unit tests and 143 simulated browser tests. CI repeats them on every push. The 33 tests of the other contracts need `sh contracts/build.sh` first, with Stellar CLI 30.0.1. [All the commands](docs/testing.md) · [Every claim with its proof](docs/claims.md)

## Documentation

| Group | Read |
|---|---|
| **Business** | [Business model](docs/business-model.md), [first market](docs/pilot.md), [roadmap](docs/roadmap.md), [supplier inquiry](docs/supplier-inquiry.md), [field notes](docs/field-notes.md) |
| **Evidence** | [Evidence](docs/evidence.md), [claims](docs/claims.md), [transactions](docs/transactions.md), [hard questions](docs/questions.md) |
| **Technical** | [Technical overview](docs/technical-overview.md), [contract](docs/contract.md), [why Stellar](docs/why-stellar.md), [testing](docs/testing.md), [security](docs/security.md) |

Path to mainnet: [roadmap](docs/roadmap.md#path-to-mainnet). Full index: [docs](docs/README.md).

## AI and prior work

All the code in this repository was written during Stellar Hacks: Full Orbit. We started on December 21, 2026. Public history starts on December 23, 2026 with [commit `4e8ac20`](https://github.com/jfacundoayala/nestra/commit/4e8ac200951416666ab59fedb2218f57ae2f0a0b).

Lucía Paz and Juan Facundo Ayala made NESTRA with the help of AI tools. We used Claude Code, Codex, Grok Bot, Grok Build and [Stellar Raven](https://raven.stellar.org/playground). We decided what to build and we approved every publication and every deployment.

NESTRA follows a web prototype Lucía made. [Brand files](docs/brand).

## Team

**Lucía Paz and Juan Facundo Ayala have built NESTRA together since day one.** We are two students from Resistencia, Chaco. Lucía studies Industrial Design and Business Administration and leads design, product and sales. Juan Facundo studies law, leads engineering and founded [chaco.dev](https://chaco.dev.ar). Their previous project, [UMBRAL](https://github.com/jfacundoayala/umbral), was selected for the BAF × Stellar Argentina Instawards in December 2026. [The project](docs/project.md#13-team).

[Hard questions](docs/questions.md) · [Glossary](docs/glossary.md) · [Docs index](docs/README.md) · [Third-party code](THIRD_PARTY.md)

[MIT license](LICENSE)
