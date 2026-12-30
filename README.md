<p align="center"><img src="docs/images/logo.png" width="104" alt="NESTRA"></p>
<h1 align="center">NESTRA</h1>
<p align="center"><b>Buy together. Pay only for your part.</b></p>
<p align="center"><b>One small piece can unlock a lower price for everyone.</b><br>Buy what you need. Better prices. Less waste.</p>
<p align="center">
  <a href="https://nestramarket.vercel.app"><img alt="Try the demo" src="https://img.shields.io/badge/Try_the_demo-6A1528?style=for-the-badge"></a>&nbsp;
  <a href="https://nestramarket.vercel.app/video/nestra-demo-en.mp4"><img alt="Watch the video" src="https://img.shields.io/badge/Watch_the_video-1B1B1D?style=for-the-badge"></a>&nbsp;
  <a href="https://stellar.expert/explorer/testnet/contract/CDPDANCHNY6O6YGKH32OCAA5G4WV2O6MXEUT63NLHA56TRMCAPTM5RMQ"><img alt="The contract on Stellar testnet" src="https://img.shields.io/badge/contract-on_Stellar_testnet-6A1528?style=for-the-badge"></a>
</p>
<p align="center">
  <a href="https://github.com/jfacundoayala/nestra/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/jfacundoayala/nestra/actions/workflows/ci.yml/badge.svg"></a>
  <a href="https://github.com/jfacundoayala/nestra/actions/workflows/verify-contracts.yml"><img alt="The contracts on Stellar are built from this code" src="https://github.com/jfacundoayala/nestra/actions/workflows/verify-contracts.yml/badge.svg"></a>
  <a href="LICENSE"><img alt="MIT license" src="https://img.shields.io/badge/license-MIT-1B1B1D"></a>
</p>

**Our cofounder Lucía needed part of a board for a university project and had to buy all of it.** The wood cost about ARS 60,000 and transport added about ARS 40,000. Close to half of the board was left over and is still at her home. [Her account](docs/field-notes.md#lucías-own-purchase), without receipts.

**NESTRA started there.** Makers, students, workshops and small businesses can share one purchase. Each buyer takes home the pieces they need. The supplier can sell a full unit in one order.

**14 of 19 suppliers** whose responses we analyzed in Resistencia confirmed they could combine orders. [What we learned](docs/market-validation.md) · [Full project guide](docs/README.md)

**In our demo you play Mary. Her piece, already cut, costs 14.68.**

| Instead of | It costs | Mary pays |
|---|---:|---:|
| The whole board | 43.68 | **66% less** |
| The same piece cut on its own | 22.00 | **33% less** |

*Test USDC and made-up prices. The 14.68 and the 43.68 include our 4% fee. The whole board comes uncut, at the group's price before it drops. The board of the demo is 1.20 × 0.80 m and her piece is about 15% of it. [All the conditions](docs/business-model.md#what-you-gain-is-more-than-the-discount).*

**No stranger holds your money.** It waits in a contract on Stellar and we have no key to take it. If the group does not fill up you can take it all back.

**One shared material, three pieces.** Anna and John each need one cut. Mary takes the last spot. All three cuts come from a single unit of MDF.

**Why the price drops.** Two businesses each ordered two full units of MDF. The three cuts count as one more unit when all spots are funded. That makes **2 + 2 + 1 = 5**. Each business pays 81.12 instead of 87.36 test USDC for its pair.

## Judge this in 60 seconds

No wallet setup or real funds required. **[Take the last spot as Mary](https://nestramarket.vercel.app/?lang=en#/last-spot)**. Look for “You” in the price breakdown. Test network slow or down? Use [the simulation](https://nestramarket.vercel.app/?simulation&lang=en#/last-spot) and start at step 2.

| Tap | You see |
|---|---|
| 1. **Try it without an account** | A test account with test money |
| 2. **Deposit 20.00 USDC** | All three pieces are funded, bringing the group to five units and lowering the price |
| 3. **See my order**, then **Close the group order** | The final price is fixed |
| 4. **Get 5.32 USDC back** | You take back what you did not spend |
| 5. **Play the shop and say it’s ready**, then **I picked it up** | The shop and the workshop are paid. **Check it on Stellar** has a link for each step |

![One open spot, the funded group with a lower price and where the money went](docs/images/last-spot.png)

*Screens from the simulation. In the live demo, people and prices are illustrative. Deposits, closing, claims and settlement are transactions on Stellar Testnet.*

With more time ([full guide](docs/test-guide.md)):

- **[Run two orders on Stellar Testnet](https://nestramarket.vercel.app/?lang=en#/judge)**. Tap **Start** to watch a successful pickup and a full refund after the shop misses its deadline.
- **[What if something goes wrong?](https://nestramarket.vercel.app/?lang=en#/what-if)** Tap **Let the shop miss the deadline**. Mary gets her 20.00 back and the shop is not paid.
- **[Try to cheat](https://nestramarket.vercel.app/?lang=en#/cheat)** and tap **Try the six**. The live contract refuses each one and says why.
- **[Cut](https://nestramarket.vercel.app/?lang=en#/cut).** Enter your pieces, go to **Share material** and tap **Create shared order**. A second account takes the rest if you open your link in a private window.
- **One command.** `node scripts/judge.mjs` tries to cheat the live contract in ten ways and gets ten refusals. It needs only Node 22 or newer and nothing is signed or sent.

## Market validation

On December 28–29, 2026, we asked material suppliers in Resistencia, northeastern Argentina, how they handle small orders.

- **20 suppliers replied** across six categories. Our analysis covers 19 responses.
- **14 of 19 (74%)** confirmed they could combine orders. Five replies were inconclusive on this question.
- **8 of those 14 (57%)** also reported a minimum size or a potential price break. Five require at least half a unit, four described discounts and one meets both conditions.

We chose shared materials for the first pilot. A minimum order can make sharing worthwhile even without a discount. Two glass suppliers reported equal prices for separate and combined orders. That is why we would compare each buyer's total cost with the best equivalent alternative, including pickup. We test a 4% savings threshold in [pricing examples](scripts/prices.py). Live comparison of supplier quotes is a roadmap item.

[Market evidence and pilot metrics](docs/market-validation.md) · [Local quote and modeled costs](docs/supplier-inquiry.md) · [Buyer interviews](docs/field-notes.md) · [Expansion plan](docs/roadmap.md#commercial-expansion)

## What is real and what is simulated

| Real, on Stellar testnet | Simulated |
|---|---|
| Deposits, refunds and payments in the last spot, **Cut**, **Watch it run by itself** and **What if something goes wrong?** | People, shops, workshops, demo prices and the notice that the goods are ready |
| The limit you give an agent | **Bulk** and **Explore**, except the last spot at Taller Norte |

All the money is test money. **Inspire** suggests what to make from the 42 ideas we wrote and from an AI. [Known limits](docs/technical-overview.md#known-limits).

## Verify the evidence

- **Demo.** [nestramarket.vercel.app](https://nestramarket.vercel.app)
- **Main contract.** [`CDPDANCHNY6O6YGKH32OCAA5G4WV2O6MXEUT63NLHA56TRMCAPTM5RMQ`](https://stellar.expert/explorer/testnet/contract/CDPDANCHNY6O6YGKH32OCAA5G4WV2O6MXEUT63NLHA56TRMCAPTM5RMQ) holds the money.
- **One finished order.** [deposit](https://stellar.expert/explorer/testnet/tx/b04f4d8a5e03266743b22586269ec4779c3607eb1aee66651fd279d32791f2ed) → [close](https://stellar.expert/explorer/testnet/tx/ff8cf1d488b94062d847e31b523f622fbeed15de0fe009513201da5e899ae2c6) → [5.32 back](https://stellar.expert/explorer/testnet/tx/ba01e527bb55b03ec52b644023c1e15a7ca4b898d7c78a78f517a94ad08fe26c) → [shop ready](https://stellar.expert/explorer/testnet/tx/1210d8a9654f432db5bbc48e54ade7722c80db62541ad61094fd54efeb602820) → [pickup](https://stellar.expert/explorer/testnet/tx/2fc084665281401210f15703b0b29978649d3fc827a14edf90a038f061ceeffc).
- **Everything on one page.** [Evidence](docs/evidence.md) has the six contracts, the judge command and what is not proved yet.

| Criterion | More proof |
|---|---|
| **Working product** (30) | [CI](https://github.com/jfacundoayala/nestra/actions/runs/51842942887) played the demo on its own Stellar network at commit `2ee6406` |
| **Innovation** (25) | [What is new](#what-is-new). Three different cuts count as one unit toward a volume discount once all three are funded. [The rule](contracts/nestra/src/lib.rs#L324-L341) and [its test](contracts/nestra/src/test.rs#L768) |
| **Real market** (25) | [Market validation](#market-validation). A calculated [17.5% to 41% less](#the-problem) than the same piece cut alone, at published prices. [Why now](#why-now-and-why-here) and [why us](#team) |
| **Code quality** (20) | The tests caught 149 of the [151 faults we put in the contracts](docs/audits/broken-rules.md). GitHub [matched the six contracts on testnet with this code](https://github.com/jfacundoayala/nestra/actions/runs/51842942854) |

## The problem

<a id="does-it-save-with-real-prices"></a>

A shop sells boards bigger than a door and a project needs a piece the size of a tray. Lucía's team built this with the wood of [that purchase](docs/field-notes.md#lucías-own-purchase). One classmate [wrote](docs/field-notes.md#what-lucía-asked-other-students) "I had to buy the whole board" (translated).

<img src="docs/images/vertice.jpg" width="220" alt="VÉRTICE, a small wooden work table with a green drawer and green legs">

Lucía asked three first-year classmates about their last purchase. Makers already coordinate material purchases in [Austin](https://yo.asmbly.org/t/14462), [Vancouver](https://talk.vanhack.ca/t/acrylic-sheet-group-buy/11538) and [London](https://discourse.southlondonmakerspace.org/t/buying-wood-gang-up/24887/11). In one furniture factory in Ecuador [19% of the chipboard](docs/business-model.md#how-much-of-a-board-is-wasted) did not become a part, counting reusable offcuts.

**Why not just buy a part?** In 17 of the 24 shops we found that publish both prices a part always costs more per square metre. In 4 it never does and in 3 it depends. Three of the 52 shops we read [sell only full units](docs/business-model.md#buying-only-a-part-costs-more-per-square-metre).

At published prices, buying a quarter of the material through NESTRA would cost **17.5% to 41% less** than the same piece cut alone. It is a calculation without delivery. [`python scripts/prices.py`](scripts/prices.py) repeats it.

| One quarter, cutting and fee included | Cut alone | With NESTRA | Less |
|---|---:|---:|---:|
| MDF 5.5 mm | ARS 22,423 | **ARS 13,221** | **41%** |
| Melamine 18 mm | ARS 36,278 | **ARS 29,534** | **18.6%** |
| MDF 18 mm | ARS 33,292 | **ARS 27,462** | **17.5%** |

**Buying only what you need.** A full unit of 5.5 mm MDF costs ARS 34,099. Your quarter costs ARS 13,221, or 61% less. Each m² costs more (ARS 11,432 against 7,167) but you skip 3.60 m² you did not need.

**A real quote.** One white 18 mm MDF board, 2.60 x 1.83 m, costs ARS 135,978.57. This shop sells whole boards only. In the worked example, sharing saves 61% to 72%. The three people are an example. Cutting is quoted separately. [Supplier inquiry](docs/supplier-inquiry.md).

## What is new

**Buy what you need. Better prices. Less waste.** NESTRA connects buyers who need different pieces of the same material. Once all pieces are funded, their combined order counts toward a volume discount. A small purchase can lower the price for other buyers too. [What we found](docs/technical-overview.md#what-is-new).

```sh
node scripts/unique.mjs
```

**Why our own contract and not a generic escrow.** A generic escrow holds one payer's money for one payee and releases it when something happens. NESTRA needs many strangers buying parts of the same material, a price that drops for everyone as the order fills, pieces of different sizes that must fit in the material, and one payment split between shop, cutting workshop and fee. One person may need a short cut from a roll of fabric, and another a different cut of wood or acrylic from the same lot.

## Why Stellar

<a id="blockchain-for-the-real-economy"></a>
<a id="why-a-blockchain-and-why-stellar"></a>
<a id="where-your-money-goes"></a>

**The hard part is who holds the money.** Strangers pay before anyone knows if the group will fill up. Nobody has a key to take it or change the rules, not even us. NESTRA is made to take blockchain to shops, cutting workshops and the people who buy from them. [The longer answer](docs/why-stellar.md).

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

**How NESTRA earns money.** The Testnet demo models a fee on completed purchases. For every 100 of material and cutting, the buyer pays 104, providers receive 96 in total and NESTRA earns 8 in gross fees, all in test money. The table below describes this configuration.

**What we would test.** In the [first pilot](docs/pilot.md), buyers would pay the shop directly. We would check whether each buyer saves after fees and pickup, whether providers accept their net amounts and whether fees cover variable costs. [Local example](docs/supplier-inquiry.md#including-costs).

| Who | What they get | What they pay |
|---|---|---|
| Buyer | A piece of the size they need | 4%, already inside the price they see |
| Shop | A full sale, with the money already deposited | 4% of its gross share |
| Workshop | All the cuts of one job | 4% of its gross share |
| NESTRA | 4% on the buyer side and 4% on the provider side, only on completed purchases | Nothing if the group fails or the money is returned |

[Business model](docs/business-model.md).

## Why now, and why here

We come from Chaco. With Corrientes, Formosa and Misiones it forms the northeast of Argentina. We want to start in Resistencia with UNNE students of Industrial Design, Graphic Design and Architecture. The region is young, and exports from the northeast grew 20.9% in 2025 while those of the whole country grew 9.3%. [The data and its limits](docs/pilot.md#why-here).

## Who it is for

Anyone who needs less than shops sell at a time. The same contract works for wood, acrylic (a hard plastic), stone, glass, metal, fabric and leather. Potential customers include students, self-taught makers, sculptors, craftspeople, designers, architects, entrepreneurs, workshops, manufacturers, small businesses and people renovating their homes. The three UNNE programs have 5,453 students, 364 of them in Industrial Design. The first pilot is 12 of those students for 30 days, after the hackathon. [A real pilot](docs/pilot.md). Small workshops come next.

## How to run it

You need Node 24 and no keys.

```sh
cd web && npm ci && npm run dev
```

It prints a local address, usually `http://localhost:5173`. Open `http://localhost:5173/#/last-spot` and tap **Try it without an account**. The page talks to the contracts already on Stellar testnet, so it needs internet. Add `?simulation` before the `#` to use no network. There the first button is **Deposit 20.00 USDC**, because no account is needed.

## Tests

The web tests need Node 24 and the contract tests need Rust 1.99.1.

```sh
(cd web && npm ci && npm test)
(cd contracts/nestra && cargo test --locked)
```

The main contract has 81 tests and all the contracts have 114 passing tests, plus 1 ignored. The web has 1,245 unit tests and 142 simulated browser tests. CI repeats them on every push. The 33 tests of the other contracts need `sh contracts/build.sh` first, with Stellar CLI 30.0.1. [All the commands](docs/testing.md) · [Every claim with its proof](docs/claims.md)

## Documentation

| Group | Read |
|---|---|
| **Business** | [Business model](docs/business-model.md), [pilot](docs/pilot.md), [roadmap](docs/roadmap.md), [supplier inquiry](docs/supplier-inquiry.md), [field notes](docs/field-notes.md) |
| **Evidence** | [Evidence](docs/evidence.md), [claims](docs/claims.md), [transactions](docs/transactions.md), [hard questions](docs/questions.md) |
| **Technical** | [Technical overview](docs/technical-overview.md), [contract](docs/contract.md), [why Stellar](docs/why-stellar.md), [testing](docs/testing.md), [security](docs/security.md) |

Path to mainnet: [roadmap](docs/roadmap.md#path-to-mainnet). Full index: [docs](docs/README.md).

## AI and prior work

All the code in this repository was written during Stellar Hacks: Full Orbit. We started on 21 December 2026. Public history starts on 23 December 2026 with [commit `4e8ac20`](https://github.com/jfacundoayala/nestra/commit/4e8ac200951416666ab59fedb2218f57ae2f0a0b).

Lucía Paz and Juan Facundo Ayala made NESTRA with the help of AI tools. We used Claude Code, Codex, Grok Bot, Grok Build and [Stellar Raven](https://raven.stellar.org/playground). We decided what to build and we approved every publication and every deployment.

NESTRA follows a web prototype Lucía made. [Brand files](docs/brand).

## Team

Lucía Paz and Juan Facundo Ayala are NESTRA’s cofounders, based in Resistencia, Argentina. Lucía studies Industrial Design and Business Administration and leads product design and sales. Juan Facundo studies law, leads engineering, and founded [chaco.dev](https://chaco.dev.ar), a developer community in Chaco. In December 2026, their previous project, [UMBRAL](https://github.com/jfacundoayala/umbral), was selected for the BAF × Stellar Argentina Instawards. [The project](docs/project.md#13-team).

[Hard questions](docs/questions.md) · [Glossary](docs/glossary.md) · [Docs index](docs/README.md) · [Third-party code](THIRD_PARTY.md)
