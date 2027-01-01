# Roadmap

NESTRA already runs end to end on Stellar Testnet. On January 1, 2027 a buyer completed a purchase with their own Varial wallet. In Resistencia, 14 shops across seven material categories told us they could receive one combined order. This roadmap goes from there to the first real orders in Resistencia, and then to real money on Stellar. Each stage starts when the one before it worked.

## Formalize supplier agreements

Before the first commercial order, sign an agreement with a local supplier and document material specifications, available stock, price breaks, quote expiration, cutting charges, fees, payout timing, pickup and returns. Give buyers a final price before they commit. Track signed agreements separately from supplier interviews.

## From one shared purchase to repeat orders

| Opportunity | Next step | Measure of progress |
|---|---|---|
| Shared materials | Agree on a material, a pickup point, and a closing date with a local supplier | A group completes an order and each buyer saves after fees, cutting, and pickup |
| Customer expansion | Invite independent makers, workshops, and small businesses alongside students | Completed orders and repeat purchases by customer group |
| Volume purchasing | Apply the volume rule demonstrated on Testnet to confirmed supplier prices | Savings unlocked for earlier buyers when the group crosses a threshold |
| Combined purchasing | Combine eligible products from one supplier under a single spending threshold | Actual savings against separate orders and time spent processing the group |
| Autonomous purchasing | Extend x402 and delegated limits to monitoring eligible offers | Purchases within the authorized budget, material requirements, and deadline |

The supplier receives a coordinated request in the proposed commercial workflow. Today the contract settles individual pickups. A consolidated payout is a separate milestone.

## Finish what is open

Each row is work already scoped. The full list is in the [technical overview](technical-overview.md#known-limits).

| Next | Where it stands today |
|---|---|
| Fingerprint account on real phones | It passes the browser tests with a fingerprint simulated by the browser. A complete fixed-price purchase already ran on a real phone on January 1, 2027, [order 1735](https://nestramarket.vercel.app/?lang=en#/receipt/1735). Next: the fingerprint on a real Android phone and an iPhone with [this checklist](phone-test.md), and then getting the account back on a new one |
| A limit that also says what to buy | Today it says how much, in which shop and until when. The agent chooses the spot |
| A relayer that pays the network fees | Today a test account in the browser pays them with test XLM, which exists only on testnet. [Who pays the network](why-stellar.md#who-pays-the-network) |
| Agents that need no XLM when they buy with a limit | Today they pay the network fee. With x402 they do not |
| The wallet you already have | Today the last spot and the fixed-price order take Varial (Freighter), xBull or Albedo through [Stellar Wallets Kit](https://github.com/Creit-Tech/Stellar-Wallets-Kit). On January 1, 2027 a buyer completed both with their own Varial wallet on Testnet. The fixed-price order went from [deposit](https://stellar.expert/explorer/testnet/tx/616a689b1641f3228704722941d2c19cb659d7e3dd3b86066deb6a154faa1878) to [pickup](https://stellar.expert/explorer/testnet/tx/76a21b3434ad09d62dc017079e278f75062c6d90a53712dd5047d8e8d620cc43), and the last spot from [deposit](https://stellar.expert/explorer/testnet/tx/2f6b0209f36435444d86d45be8285d97061f6df3bc624bf7ac78ff1b3f24dc52) to [pickup](https://stellar.expert/explorer/testnet/tx/63110a965e6f8ccdc7ad06a00203b8dfb61cb1c7fa5ce9e8db119d0fe706c21c). Next: the same purchase with xBull and Albedo, which open a window that a browser may block. After that, the wallet on the other screens. WalletConnect and hardware wallets are outside this version. The fingerprint stays first, because it asks nobody to install anything |
| A link that completes the order from a wallet | Today a buyer opens an order from its link or QR code and signs on our page. Next: a [SEP-7](https://github.com/stellar/stellar-protocol/blob/master/ecosystem/sep-0007.md) link that opens the deposit in the buyer's own wallet, ready to review and sign |
| A screen where the shop publishes | Today orders open from the demo, from the fixed-price order, from **Cut** or from the [command line](technical-overview.md#known-limits). Next: the shop sets the material, the price breaks and the closing date, and marks the order as ready, on one screen. It leads to stage 2 |
| More people at the same moment | On January 1, 2027 five complete purchases started together on Testnet and all five finished, orders 1759 to 1763. The page asks again when two orders [aim at the same number](contract.md#known-limits-of-this-version). Next: the practice agent waits its turn in the same way, every server shares one count of requests, and a new contract numbers the orders of each shop on its own |
| A second key for the same account | Today it opens on another device if Google or Apple copied the passkey there, and access to the account depends on that copy. A second key could also move the money, so who keeps it matters as much as having it. The account contract already has `add_signer` and `remove_signer`, so it should not need a new contract. Next: the page uses them, with a test |
| Accounts that stay alive on their own | Today a fingerprint account that nobody uses for about a week is archived on testnet and has to be restored. That short life is a Testnet setting, and on the main network it is about 120 days. The next version renews the account and its key each time the person buys, and a test restores an archived account and an archived order |
| A purchase tied to its cutting plan | Today `check_layout` proves that the pieces fit and `open_shared` opens the spots, in two separate calls. The next contract would keep a hash of the plan it checked. It needs a new contract |
| A page to recover your money if our site is down | Today it takes [one or two commands with the Stellar CLI](transactions.md#taking-money-back-without-our-site) |
| An arbiter from outside, with a screen | On testnet the arbiter is our own team and decides [from the command line](transactions.md#a-buyer-complains-and-the-arbiter-decides) |
| Leaving a group early | Today a deposit waits until the closing date. This comes after the hackathon and needs a new contract |
| A pickup code | Today the buyer's confirmation, or the end of the time to report a problem, releases the payment, so a buyer has to report a shop that says ready too early. [Known risks](security.md#known-risks). A code shown at the counter would prove the pickup itself. This comes after the hackathon and needs a new contract |
| Attested contract builds | Today GitHub [rebuilds the contracts and compares hashes](transactions.md#the-code-here-is-the-code-on-stellar). The [candidate workflow](../contracts/README.md#candidate-provenance-for-the-next-deployment) prepares SEP-55 provenance for a future deployment. The current Testnet checks use separate SEP-58 records |
| One source for the contract types | Today each contract is its own crate and writes the types it shares. The next deployment keeps them in one crate, checks the token when it is deployed and adds a format check to CI. [Details](contract.md#known-limits-of-this-version) |
| Our own index of contract events | Today old transactions are read from Horizon, which Stellar's docs describe as [nearing end-of-life](https://developers.stellar.org/docs/data/apis), and the public RPC keeps about 7 days |
| Small orders that [fill a purchase](security.md#known-risks) | The next version of the contract limits whole-unit orders by quantity and not by count, or asks a minimum per order |

## Stages

Each stage says what moves on Stellar and what does not. Today everything on Stellar runs on Testnet with test USDC.

| Stage | What we do | What moves on Stellar | What does not | We go on if |
|---|---|---|---|---|
| **1. First real orders in Resistencia** | Industrial Design students of the Faculty of Architecture and Urbanism of the National University of the Northeast (FAU-UNNE), and a shop that sells whole units. The whole purchase already runs on Testnet. Next: the first real orders. [First market](pilot.md) | The order, its spots and its steps, written on Testnet with test USDC. No real money | The real payment. Each person pays the shop in pesos, the way that shop already takes payments. NESTRA does not hold or move it | The first orders fill and the shop wants to continue |
| **2. The shop runs it alone** | It publishes and marks orders as ready on Testnet without our help | The same Testnet record | The real payment. People still pay the shop in pesos | One shop publishes on its own |
| **3. Getting ready for real money** | External audit, legal review and a new contract. It has an independent arbiter, more time to report a problem and a limit on small orders. The legal review answers whether NESTRA [has to register](business-model.md#virtual-assets-the-registry-and-the-invoice) | Tests of the new contract on Testnet, and login, deposit and withdrawal with the Stellar test anchor | Real money | No serious finding is left open |
| **4. [Pay in pesos](#from-pesos-to-usdc-and-back)** | People pay in pesos and never see USDC. A licensed partner makes the exchange, or NESTRA does it once the law allows us to. The buyer sees the cost before paying. Leftover pieces are sold for real. USDC from other networks comes here too | **Real money for the first time.** The partner turns each payment into USDC, the contract on the main network holds it until the pickup, and the shop is paid from it | The pesos themselves. They stay with the partner and the banks | One payment of each kind arrives correctly, and the saving is still at least 4% after the exchange |
| **5. Growing** | More schools, materials with special cuts, more cities | The same as stage 4 | | |

**When real money first touches Stellar.** In stage 4, and not before. Three things come first: an agreement with an anchor or another licensed ramp, the audit and legal review of stage 3, and a contract on the main network. [How a student would get USDC](business-model.md#how-a-student-would-get-usdc).

**Why the page says USDC and stages 1 and 2 say pesos.** The page is the Testnet demo, and every amount on it is test USDC. In stages 1 and 2 that record stays on Testnet and the real payment is in pesos at the shop. We decide how the page shows an order that is paid in pesos, and whether NESTRA charges its 4% in those two stages, before the first order.

### What changes with each kind of buyer

Students come first. Workshops and small and medium businesses come next, starting with interviews. The table below is our plan for each kind of buyer.

| Buyer | How we would reach them | Invoice | Payment terms | Delivery |
|---|---|---|---|---|
| **Students** of Industrial Design at FAU-UNNE, then Graphic Design and Architecture | Class groups, with the link and the QR code of each open unit. Lucía studies there | The shop's usual receipt for the piece. A fee invoice to a final consumer | The whole part is paid before the unit is cut | One pickup at the shop or at one point near the school. No delivery |
| **Makers and self-taught builders** in north-east Argentina | The shop's counter and maker groups | The same as students. Some will ask for an invoice for their own activity | The same deposit before the cut | Pickup. A bigger piece may need transport, which the buyer arranges |
| **Small workshops** | The shop's own customers, one visit at a time | An invoice they can deduct. [Law 25,345](business-model.md#the-law) may not let them deduct a payment in USDC, so they would need the peso path of stage 4 | Open question. A workshop may want to pay on delivery or on account, and the contract only knows a deposit paid first | Whole units need a vehicle. The shop's own delivery, if it has one |
| **Small and medium businesses** | Direct sales | An invoice with VAT shown apart, and often a purchase order first | Open question. A business may ask to pay after delivery, which the contract does not offer | Delivery to their address, and one payout to the supplier for the whole order. The contract settles each pickup on its own today |

**Where the first orders start.** We decided to start only with shops that sell and cut in the same place, or with a workshop very near. That keeps transport, cost and time low. [Why](business-model.md#where-we-start).

**With whom, why with shops and why in our region.** [First market](pilot.md).

**Before the first real orders.** Our [field notes](field-notes.md) cover one cofounder’s purchase and the written answers of three of the six classmates Lucía asked. The [buyer research](buyer-validation.md) of January 1, 2027 adds how people buy today and what stops them from sharing. Next: more conversations about the last purchase, outside Lucía's team and her class, asking how long they would wait and what they would pay. With each shop we confirm the listing, the fee, the payment timing and the cutting price in writing.

## From pesos to USDC and back

This is the plan for stage 4. The read-only price comparison below already runs against the Stellar test anchor.

A Stellar [anchor](https://developers.stellar.org/docs/learn/fundamentals/anchors) turns pesos into tokens and back. It lists its servers in a [stellar.toml](https://github.com/stellar/stellar-protocol/blob/master/ecosystem/sep-0001.md) file.

| Step | Standard |
|---|---|
| Prove who owns the account | [SEP-10](https://github.com/stellar/stellar-protocol/blob/master/ecosystem/sep-0010.md), or [SEP-45](https://github.com/stellar/stellar-protocol/blob/master/ecosystem/sep-0045.md) for smart accounts like ours. SEP-45 is still a draft |
| Deposit or withdraw | [SEP-24](https://github.com/stellar/stellar-protocol/blob/master/ecosystem/sep-0024.md) on the anchor's own page, or [SEP-6](https://github.com/stellar/stellar-protocol/blob/master/ecosystem/sep-0006.md) without that page |
| Know the price first | [SEP-38](https://github.com/stellar/stellar-protocol/blob/master/ecosystem/sep-0038.md), also a draft |

A fingerprint account is a contract, and a payment from a contract cannot carry a memo. An exchange that finds deposits by memo would not credit it, unless it reads the muxed address that Stellar's token contract accepts since Protocol 23. It is one of the first things to try with a provider.

The [anchor directory](https://anchors.stellar.org) lists [Anclap](https://api.anclap.com/.well-known/stellar.toml) and others for Argentina. We opened only Anclap's file, on December 25, 2026. It had SEP-24, SEP-6 and SEP-10 for a peso token called ARS, and no SEP-38 or SEP-45. So that ARS would still have to be swapped for USDC, and accounts like ours could not log in there. On December 31, 2026 we read it again and looked for other ramps. [What we could verify, what it would cost and what we could not confirm](business-model.md#how-a-student-would-get-usdc).

We can compare the funding cost of two order totals through the Stellar test anchor. From the repository root, run `python scripts/anchor_prices.py --alone 19.02 --shared 15.69`. These are the [business model](business-model.md) estimates for the same 136 × 90 cm piece of 18 mm MDF (engineered wood), alone and in a four-person order. The script checks for the configured Testnet USDC issuer and a USD wire route, then requests two indicative SEP-38 prices. It compares the USD totals including the anchor fee once. This read-only experiment does not lock a rate, include external bank charges or change checkout. Run `python scripts/test_anchor_prices.py` for offline examples.

The first step needs nobody's permission. We would try login, deposit and withdrawal on testnet with the [Stellar test anchor](https://testanchor.stellar.org/.well-known/stellar.toml), which has no pesos. A shop could then be paid in pesos the same way, by withdrawing its USDC through an anchor.

## Path to mainnet

Real money comes after the first real orders. [Stages](#stages). Four pieces of work take NESTRA there.

- **Outside review.** A security audit by an outside team and a legal review.
- **A new contract.** It has an independent arbiter and more time to report a problem.
- **Network fees paid for the buyer.** Today a throwaway account in the browser pays them with test money. Real buyers need a service that pays them.
- **Pesos.** People pay in pesos through a licensed partner and never see USDC.
