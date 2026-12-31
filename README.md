<p align="center"><img src="docs/images/logo.png" width="104" alt="NESTRA"></p>
<h1 align="center">NESTRA</h1>
<p align="center"><b>Buy materials together. Pay only for your part.</b></p>
<p align="center">
  <a href="https://nestramarket.vercel.app/?lang=en#/last-spot"><img alt="Try the demo" src="https://img.shields.io/badge/Try_the_demo-6A1528?style=for-the-badge"></a>&nbsp;
  <a href="https://nestramarket.vercel.app/video/nestra-demo-en.mp4"><img alt="Watch the video" src="https://img.shields.io/badge/Watch_the_video-1B1B1D?style=for-the-badge"></a>
</p>

## What NESTRA does

**One buyer can lower the price for everyone.** We built NESTRA for **Stellar Hacks: Full Orbit** so students, independent makers, workshops, and small businesses can share materials and qualify for volume prices together. Buyers choose the pieces they need, and a supplier can sell a full board. A cutting workshop earns the cutting charge. NESTRA’s model earns a fee on completed purchases.

While studying Industrial Design, our cofounder Lucía and her classmates bought wood for a university project. Nearly half went unused. Another maker could have used that wood and shared the cost. NESTRA brings those buyers together before anyone has to buy the whole board.

## How one small piece lowers the price

Two businesses order two full boards each. Three people need smaller pieces of MDF, an engineered wood product used in furniture. All three pieces fit on **one more board**. When Mary funds the last piece, that board counts toward the supplier’s volume discount. The drawing shows only the three cuts. The order totals **2 + 2 + 1 = 5 boards**.

| Buyer | Before | With the group | Savings |
|---|---:|---:|---:|
| Mary, same piece ordered individually | 22.00 | 14.68 | **33%** |
| Sign shop, two boards | 87.36 | 81.12 | 6.24 |
| Small business, two boards | 87.36 | 81.12 | 6.24 |

All prices are illustrative USDC on Stellar Testnet. Mary’s final cost includes cutting and the buyer fee. The businesses save money on the same quantity. Mary’s purchase changes their price even though they ordered first.

## Try the product

**[Pay the exact price](https://nestramarket.vercel.app/?lang=en#/exact)** or [verify five payments](https://nestramarket.vercel.app/?lang=en#/receipt/1673) immediately. Compare the same piece at 22 USDC alone and 14.6848 USDC together. Select **Deposit 14.6848 USDC**, keep the tab open for about three minutes, then confirm the simulated pickup. The app verifies all five payments on Stellar Testnet. No installation, wallet setup, or real money is required.

**[Try flexible pricing as Mary](https://nestramarket.vercel.app/?lang=en#/last-spot)** to see how a price drop works after buyers have committed.

1. Select **Try it without an account**, then **Deposit 20.00 USDC**. Open the volume breakdown to see how the other two orders benefit.
2. Choose **See my order** and **Close the group order** to set the final price. Select **Get 5.32 USDC back** to claim the difference between Mary’s deposit and her cost.
3. Select **Play the shop and say it’s ready**. The funds stay in the contract until you confirm **I picked it up**. Select **Check it on Stellar** to inspect the payment.

![Mary chooses a piece, completes the group, and checks her purchase](docs/images/last-spot.png)

*Screens from the simulation. The live flow records deposits, refunds, and settlement on Stellar Testnet.*

Prefer a guided walkthrough? [Run two orders](https://nestramarket.vercel.app/?lang=en#/judge) and select **Start**. The first reaches pickup. The second misses its deadline and the buyer recovers the full deposit. If Testnet is unavailable, use the [payment simulation](https://nestramarket.vercel.app/?simulation&lang=en#/last-spot).

## Why Stellar

<a id="blockchain-for-the-real-economy"></a>

Buyers can commit independently without giving a group organizer control of their money. A Soroban contract counts a shared board only when every piece is funded. It applies the qualifying price, accounts for each buyer’s contribution, and separates the supplier payout, workshop payout, and fees. A completed order can release funds for one buyer’s pickup while other buyers are still waiting.

**What if the group falls short?** In [order 1672](docs/exact-deposit.md), Mary recovered her entire 14.6848 USDC deposit when the group missed its target.

The web app uses React, TypeScript, and the Stellar SDK. Rust contracts implement the purchase rules. The [agent integration](docs/agents.md#verify-an-x402-purchase) supports x402 payments and delegated spending limits. [Check how a 15 USDC cap stopped a 20 USDC deposit](docs/agents.md#check-the-spending-cap). [See the architecture and contract roles](docs/technical-overview.md).

**Live on Testnet.** The purchase, collection of unused funds, pickup, and refund paths use test assets with no real-world value. The app also offers an explicit simulation mode. The demo participants, shops, prices, and physical pickup are examples. Bulk and Explore use illustrative listings, apart from the live last-spot flow. Inspire combines a curated idea library with optional AI suggestions.

## Market fit

<a id="why-now-and-why-here"></a>

**14 suppliers in Resistencia, Argentina, across seven material categories confirmed they could accept a combined order.** Five described minimum sizes and four described potential discounts. One appeared in both groups. These eight suppliers illustrate two ways buyers can save, by sharing a minimum purchase or by qualifying for volume pricing.

A local supplier quoted ARS 135,978.57 for a full board of white 18 mm MDF. Our proposed layout fits eight pieces for three projects onto about 91% of the material. The supplier provided the material price. Our [cost breakdown](docs/supplier-inquiry.md) identifies the estimates for cutting, pickup, and fees separately.

Lucía also asked six Industrial Design classmates about buying materials, informally, by message and in person. We kept three written answers, about MDF, gray cardboard and corrugated plastic. Lucía says those three told her they would use NESTRA, but we have no written answer about that. Our [market research](docs/market-validation.md) distinguishes stated interest, supplier terms, and modeled savings. The next milestone is a completed local group order followed by a repeat purchase.

<details>
<summary>How local buying conditions compare with published prices</summary>

<img src="web/public/workstation-studio.webp" width="220" alt="Lucía’s university project, a wooden table with a green drawer">

**Why share a full board?** In 17 of the 24 shops with comparable published prices, a smaller piece always cost more per square meter. In 4 it never does and in 3 it depends on the product. This price comparison is separate from the supplier interviews.

For 5.5 mm MDF, a full board costs ARS 34,099. A shared quarter including cutting and fees costs ARS 13,221, or 61% less than the full board. The buyer pays ARS 11,432 per square meter instead of ARS 7,167 but avoids buying 3.60 m² of unneeded material. Run `python scripts/prices.py` to reproduce the comparison.

</details>

## Business model

On a completed purchase, the buyer pays 4% on materials and cutting. Each provider pays 4% on its own share. Pickup is arranged separately. A useful comparison includes each buyer’s travel cost, the cutting charge, and the fee, alongside the best equivalent individual offer.

In our three-project example, deposits total ARS 153,897.73. Providers receive ARS 142,059.44. Gross fees of ARS 11,838.29 leave **ARS 8,838.29 before fixed costs** after an assumed ARS 3,000 in variable expenses. These are modeled economics. [Follow the money](docs/business-model.md).

## How to run

<a id="how-to-run-it"></a>

Install Git and Node.js 24. Testnet is the default and requires internet access. You can run the purchase flow without secret keys.

```sh
git clone https://github.com/jfacundoayala/nestra
cd nestra/web
npm ci
npm run dev
```

Open `http://localhost:5173/?lang=en#/last-spot`. Use `VITE_NETWORK=none` for a local simulation. Optional settings for development and AI providers are in [AGENTS.md](AGENTS.md). Keep provider keys on the server.

## Verify the build

From the repository root, run `node scripts/judge.mjs` to check the deployed contracts, trace Mary’s payment, and reconcile the Testnet balance. Run `npm test` and `npm run build` inside `web` for local checks.

- [Inspect the NESTRA contract](https://stellar.expert/explorer/testnet/contract/CDPDANCHNY6O6YGKH32OCAA5G4WV2O6MXEUT63NLHA56TRMCAPTM5RMQ) or [verify Mary’s pickup](https://stellar.expert/explorer/testnet/tx/2fc084665281401210f15703b0b29978649d3fc827a14edf90a038f061ceeffc).
- [Run the full test suite](docs/testing.md) or check the [latest GitHub results](https://github.com/jfacundoayala/nestra/actions/workflows/ci.yml).

## Roadmap

We plan to start with design and architecture students at the National University of the Northeast (Universidad Nacional del Nordeste, UNNE) in Resistencia. One material, one pickup point, and one closing date concentrate demand. Next we will measure repeat use by workshops, establish supplier agreements, and expand into eligible combinations of products. [Roadmap](docs/roadmap.md) · [Documentation](docs/README.md)

<a id="ai-and-prior-work"></a>

## Team and prior work

All the code in this repository was written during Stellar Hacks: Full Orbit. We started on December 21, 2026. Public history starts on December 23, 2026 with [commit `4e8ac20`](https://github.com/jfacundoayala/nestra/commit/4e8ac200951416666ab59fedb2218f57ae2f0a0b).

Lucía Paz and Juan Facundo Ayala made NESTRA with the help of AI tools. We used Claude Code, Codex, Grok Bot, Grok Build and [Stellar Raven](https://raven.stellar.org/playground). The cofounders made the product decisions and reviewed the work.

NESTRA follows a web prototype Lucía made. [Brand files](docs/brand).

<a id="team"></a>

**Lucía Paz and Juan Facundo Ayala have built NESTRA together since day one.** We are two students from Resistencia, Chaco. Lucía studies Industrial Design and Business Administration and leads design, product and sales. Juan Facundo studies law, leads engineering and founded [chaco.dev](https://chaco.dev.ar). Our previous project, [UMBRAL](https://github.com/jfacundoayala/umbral), was selected for the BAF × Stellar Argentina Instawards in December 2026. [The project](docs/project.md#13-team).

[MIT license](LICENSE) · [Third-party credits](THIRD_PARTY.md)
