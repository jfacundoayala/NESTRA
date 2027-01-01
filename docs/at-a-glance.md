# NESTRA at a glance

One row per question a reviewer asks. Each answer links to its proof. Amounts are test USDC on Stellar Testnet unless the row says otherwise.

| Topic | Answer | Proof |
|---|---|---|
| **Project** | NESTRA lets students, makers and small businesses buy a material together. Each buyer pays only for their own piece. | [README](../README.md) |
| **Problem** | Small orders miss the volume price. Smaller formats cost more per square meter in 35 of 43 comparisons (81.4%) across 24 shops, with a median difference of +27.3%. Buyers who must take a whole unit end up with material they do not use. | [Comparison method](business-model.md#buying-only-a-part-costs-more-per-square-meter) |
| **Origin** | For a university project Lucía's team bought a whole board. Nearly half of it was left over. | [Field notes](field-notes.md#lucías-own-purchase) |
| **Solution** | Buyers fund spots in one shared order. Only a fully funded unit counts toward the supplier's volume discount. When the last spot is funded, the lower price applies to every buyer, including those who joined earlier. | [Contract rule](../contracts/nestra/src/lib.rs#L324-L341) and [its test](../contracts/nestra/src/test.rs#L768) |
| **Result in the demo** | Mary pays 14.68 instead of 22.00 for the same cut (33% less), or 66% less than buying the full board at 43.68. Two businesses save 6.24 each. Three comparable purchases save 19.80 together. | [Completed order 1673](https://nestramarket.vercel.app/?lang=en#/receipt/1673) |
| **Innovation** | The cut plan changes the price. A Soroban contract counts funded units, selects the qualifying price and applies it to earlier buyers too. | [Compare prior work](technical-overview.md#what-is-new) |
| **Working product** | Deposits, refunds and settlement run on Stellar Testnet. The exact deposit works without a wallet. Last Spot also supports passkeys and external wallets. | [Try the exact deposit](https://nestramarket.vercel.app/?lang=en#/exact) |
| **Real wallet purchase** | On January 1, 2027 a buyer completed the demo purchase with their own Varial wallet. | [Deposit](https://stellar.expert/explorer/testnet/tx/2f6b0209f36435444d86d45be8285d97061f6df3bc624bf7ac78ff1b3f24dc52) · [Pickup and payout](https://stellar.expert/explorer/testnet/tx/63110a965e6f8ccdc7ad06a00203b8dfb61cb1c7fa5ce9e8db119d0fe706c21c) |
| **Refund path** | When a group misses its target, each buyer reclaims the full deposit from the contract. On order 1672 Mary recovered 14.6848. | [Refund on order 1672](exact-deposit.md#check-the-two-orders) |
| **Use of Stellar** | Six Soroban contracts in Rust, none upgradeable. USDC through the Stellar Asset Contract. x402 agent payments. Passkey smart accounts. Stellar Wallets Kit. SEP-1, SEP-41, SEP-43, SEP-55, SEP-58 and SEP-60. | [Why Stellar](why-stellar.md) |
| **Agent payments** | An agent funds a spot with an x402 payment of 20 USDC and 5.3152 returns to it. The person can set a signed spending limit. In an earlier order [the person confirmed the pickup](https://stellar.expert/explorer/testnet/tx/e5c7d88d72a36661aee2c82eb1ab95f0b7168f8bc5e39e21cc343ff8335586c4). | [Agent payment on order 1670](agents.md#verify-an-x402-purchase) |
| **Technical quality** | 1,391 automated tests, 27 read-only Testnet checks and six reproducible contract builds. | `node scripts/judge.mjs` and [Testing](testing.md) |
| **Security** | The contract restricts payouts. In a dispute, the demo team can approve the preset payment or refund that buyer. | [Security](security.md) |
| **Market** | First users are Industrial Design students at the National University of the Northeast in Resistencia, Argentina. 14 shops across seven material categories told us they could receive one combined order. | [Market validation](market-validation.md) |
| **Business model** | Buyers pay 4% and each provider pays 4%, only when an order succeeds. | [Business model](business-model.md) |
| **Roadmap** | The first real orders in Resistencia under a supplier agreement, then workshops and small businesses. | [Roadmap](roadmap.md) |
| **Team** | Lucía Paz leads design, product and sales. Juan Facundo Ayala leads engineering. Their previous project, UMBRAL, was selected for the BAF × Stellar Argentina Instawards. | [README](../README.md#team) |
| **Built during the hackathon** | All the code was written during Stellar Hacks: Full Orbit. Public history starts on December 23, 2026. | [First commit](https://github.com/jfacundoayala/nestra/commit/4e8ac200951416666ab59fedb2218f57ae2f0a0b) |
| **Links** | Live app, source and evidence by claim. | [App](https://nestramarket.vercel.app/?lang=en) · [Repository](https://github.com/jfacundoayala/nestra) · [Evidence by claim](claims.md) |
