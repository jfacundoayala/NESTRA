# When does buying together save money?

**Three projects, eight pieces, one MDF board.** A supplier in Resistencia quoted USDC 77.70 for a full board and required buyers to take the whole unit. In our proposed layout, three projects use roughly 91% of that board. Sharing lets buyers divide a minimum purchase even when the supplier offers no additional discount.

[Check the dimensions](#local-mdf-quote-and-modeled-savings) · [Follow the costs and fees](#including-costs) · [Try the same rules on the site, in example USDC](https://nestramarket.vercel.app/?lang=en#/shared-quote)

## What shops answered about a combined order

On December 28 and 29, 2026 we contacted material shops in Resistencia, Argentina, by WhatsApp and phone. We asked one practical question: if several people place a single order with a single payment, would you accept it?

| Step | Shops |
|---|---:|
| Contacted | 37 |
| Replied | 19 |
| Did not reply | 18 |
| Answered the question about one combined order | 14 |
| Said yes to it | 14 |
| Replied without answering that question | 5 |

**14 of the 37 shops we contacted said yes.** This is not an acceptance rate. The other 23 gave no answer to the question, nobody picked the 37 at random and all of them are in one city. The record we kept does not say whether any of the 19 replies was only an automatic message.

The 14 answered a question. None of them has joined NESTRA, signed an agreement, accepted a fee or taken an order. We name no shop on this page.

The table groups the 14 by the material discussed, in seven categories. Each supplier appears once.

| Material discussed | Suppliers | What they reported |
|---|---:|---|
| MDF, plywood and related wood products | 4 | Two require full units. Another sells half or full units and described up to 25% off depending on order value, excluding credit cards. The fourth also sells offcuts. Cutting terms vary. |
| Acrylic and expanded PVC | 1 | Minimum half a unit. The buyer would need to arrange cutting elsewhere. |
| Steel and galvanized metal | 1 | Full units only. The smallest size offered was 1 × 2 m. No cutting service. |
| Ceramic tile and flooring | 2 | One supplier allows eligible products to reach USDC 348.57 after discounts. The roughly 24% saving applied to one ceramic product. The other sells individual flooring pieces. |
| Fabric and denim | 3 | Two described 10% off from 10 meters with a coordinated purchase and pickup. The third sells denim by weight. |
| Glass | 2 | Both accept combined orders. Neither reported a price advantage for the same work. |
| Granite and marble | 1 | Custom cuts and combined orders are available. No discount was confirmed. |

## What we asked and what we did not

**What we asked.** Whether the shop would take one combined order with a single payment. The shops also told us their minimum sizes, cutting and discounts, which the table above records.

**The product does not do that yet.** The contract on Stellar Testnet does not pay the shop once. It settles buyer by buyer. After the shop says the goods are ready, each pickup confirmation pays the shop and the cutting workshop for that buyer's part. If a buyer neither confirms nor reports a problem in time, the shop can also be paid for that buyer. So a yes to one order with one payment is not a yes to the way NESTRA pays today. One consolidated payout is a future goal.

**What we did not ask.** No shop was asked about the 4% provider fee, about being paid after pickup or about USDC.

**The next questions to ask a shop**

1. Would you accept receiving 4% less than your price on an order that reaches you through NESTRA?
2. Would you accept being paid when each buyer confirms the pickup, or after the time to report a problem ends, and not at the sale, with the deposits already held by a contract?
3. Would you accept USDC, or only pesos through a partner that exchanges them? That path is [not built](roadmap.md#from-pesos-to-usdc-and-back).
4. Would you confirm stock, a cutting plan, a price and a pickup window for one real board?

Until a shop answers these, we count no shop as agreeing to NESTRA's terms.

## What we learned

Of the 14, five suppliers require at least a half unit, including three that require full units. Four described potential discounts. One of those four also reported a minimum size, so the two groups cover eight distinct suppliers. These conditions show where to look for savings. Actual savings depend on each buyer's alternative, cutting and pickup.

Start with shared materials where minimum sizes matter. Test volume pricing where quantities unlock a discount, then combinations of eligible products at a single supplier. Today the contract settles by buyer. A consolidated supplier payout is a future goal.

## Local MDF quote and modeled savings

The material price is a real quote. The percentages below cover material only. The three people and their pieces are an example.

One white 18 mm MDF board, 2.60 x 1.83 m, costs USDC 77.70. This shop sells whole boards only.

| | Pieces | Buying alone | Sharing one board | Less |
|---|---|---|---|---|
| Person 1 | 2 of 120 x 60 cm | USDC 77.70 | USDC 25.90 | 67% |
| Person 2 | 1 of 120 x 60 cm, 1 of 120 x 40 cm | USDC 77.70 | USDC 21.58 | 72% |
| Person 3 | 4 of 60 x 70 cm | USDC 77.70 | USDC 30.22 | 61% |

The board price is split by the area of each person's pieces. By our own layout, the eight pieces use about 91% of the board. Cutting is quoted separately and is not included. The shop has not yet confirmed the layout or the final price.

## Including costs

This example applies the [Testnet fee structure](business-model.md) to a hypothetical completed purchase shown in USDC equivalents. The [first market](pilot.md) is Resistencia. Supplier replies establish ordering practices only. The [fixed conversion](business-model.md) is applied after calculating fees. Displayed amounts are rounded independently.

Assume one board, USDC 6.86 for cutting and USDC 5.14 in personal pickup expenses across three buyers, split evenly for this example. The buyer fee is 4% of material plus cutting, rounded up per buyer to cents. Each provider fee is 4% of its own gross share, rounded down per buyer and provider to cents in the source currency before conversion. Buyers cover their travel directly. Each deposit covers material, cutting and the buyer fee. Only the material price is quoted. The alternative below conservatively assumes free cutting and pickup of a full board at this supplier. A cheaper equivalent alternative must replace it if available.

| Buyer | Material | Cut | Buyer fee | Deposit USDC | Personal pickup | All-in cost USDC |
|---|---:|---:|---:|---:|---:|---:|
| A | 25.90 | 2.29 | 1.13 | 29.31 | 1.71 | 31.03 |
| B | 21.58 | 2.29 | 0.95 | 24.82 | 1.71 | 26.54 |
| C | 30.22 | 2.29 | 1.30 | 33.80 | 1.71 | 35.52 |

The modeled deposits add up to USDC 87.94. Personal pickup brings the combined cost to USDC 93.08. The shop and workshop would receive the following amounts upon completion.

| Provider | Gross USDC | Fee USDC | Net USDC |
|---|---:|---:|---:|
| Material supplier | 77.70 | 3.11 | 74.59 |
| Cutting provider | 6.86 | 0.27 | 6.58 |
| Total | 84.56 | 3.38 | 81.18 |

The USDC 3.38 in buyer fees and USDC 3.38 in provider fees yield USDC 6.76 in gross fees. The difference of three cents comes from rounding. Net payouts plus fees reconcile to the deposits. After the two taxes we assume on those fees, USDC 5.28 would be left toward fixed costs, or USDC 2.75 if NESTRA paid the conversion between pesos and USDC for everyone. [The arithmetic](business-model.md). Only the material price is a supplier quote. A live order requires confirmed stock, layout, expenses and acceptance by all parties.

Lucía Paz and Juan Facundo Ayala have built NESTRA together since day one.
